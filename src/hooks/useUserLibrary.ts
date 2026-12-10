import { useState, useEffect, useCallback } from 'react';
import type { MRIProtocol, PhysicsParams, SavedLabPreset, UserLibraryState } from '@/types/mri';

const STORAGE_KEY = 'mri_clinical_assistant_library_v1';

const EMPTY_LIBRARY: UserLibraryState = {
  bookmarkedProtocols: [],
  bookmarkedSequences: [],
  protocolNotes: {},
  customProtocols: [],
  savedLabPresets: [],
};

function safeReadLibrary(): UserLibraryState {
  if (typeof window === 'undefined') return EMPTY_LIBRARY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_LIBRARY;
    const parsed = JSON.parse(raw) as Partial<UserLibraryState>;
    return {
      bookmarkedProtocols: Array.isArray(parsed.bookmarkedProtocols) ? parsed.bookmarkedProtocols : [],
      bookmarkedSequences: Array.isArray(parsed.bookmarkedSequences) ? parsed.bookmarkedSequences : [],
      protocolNotes: parsed.protocolNotes && typeof parsed.protocolNotes === 'object' ? parsed.protocolNotes : {},
      customProtocols: Array.isArray(parsed.customProtocols) ? parsed.customProtocols : [],
      savedLabPresets: Array.isArray(parsed.savedLabPresets) ? parsed.savedLabPresets : [],
    };
  } catch {
    return EMPTY_LIBRARY;
  }
}

export function useUserLibrary() {
  const [library, setLibrary] = useState<UserLibraryState>(() => safeReadLibrary());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }, [library]);

  const toggleProtocolBookmark = useCallback((protocolId: string) => {
    setLibrary((prev) => {
      const exists = prev.bookmarkedProtocols.includes(protocolId);
      return {
        ...prev,
        bookmarkedProtocols: exists
          ? prev.bookmarkedProtocols.filter((id) => id !== protocolId)
          : [...prev.bookmarkedProtocols, protocolId],
      };
    });
  }, []);

  const toggleSequenceBookmark = useCallback((sequenceId: string) => {
    setLibrary((prev) => {
      const exists = prev.bookmarkedSequences.includes(sequenceId);
      return {
        ...prev,
        bookmarkedSequences: exists
          ? prev.bookmarkedSequences.filter((id) => id !== sequenceId)
          : [...prev.bookmarkedSequences, sequenceId],
      };
    });
  }, []);

  const setProtocolNote = useCallback((protocolId: string, note: string) => {
    setLibrary((prev) => ({
      ...prev,
      protocolNotes: {
        ...prev.protocolNotes,
        [protocolId]: note,
      },
    }));
  }, []);

  const saveCustomProtocol = useCallback((protocol: MRIProtocol) => {
    setLibrary((prev) => {
      const exists = prev.customProtocols.some((p) => p.id === protocol.id);
      return {
        ...prev,
        customProtocols: exists
          ? prev.customProtocols.map((p) => (p.id === protocol.id ? protocol : p))
          : [{ ...protocol, isCustom: true, createdAt: new Date().toISOString() }, ...prev.customProtocols],
      };
    });
  }, []);

  const deleteCustomProtocol = useCallback((protocolId: string) => {
    setLibrary((prev) => ({
      ...prev,
      customProtocols: prev.customProtocols.filter((p) => p.id !== protocolId),
      bookmarkedProtocols: prev.bookmarkedProtocols.filter((id) => id !== protocolId),
    }));
  }, []);

  const saveLabPreset = useCallback((name: string, params: PhysicsParams, note?: string) => {
    const newPreset: SavedLabPreset = {
      id: `lab-preset-${Date.now()}`,
      name: name.trim() || 'Cấu hình MRI tùy chỉnh',
      note: note?.trim(),
      params,
      createdAt: new Date().toISOString(),
    };
    setLibrary((prev) => ({
      ...prev,
      savedLabPresets: [newPreset, ...prev.savedLabPresets],
    }));
    return newPreset;
  }, []);

  const deleteLabPreset = useCallback((presetId: string) => {
    setLibrary((prev) => ({
      ...prev,
      savedLabPresets: prev.savedLabPresets.filter((p) => p.id !== presetId),
    }));
  }, []);

  const exportLibraryJson = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'MRI Clinical Assistant',
      version: 1,
      data: library,
    };
    return JSON.stringify(payload, null, 2);
  }, [library]);

  const importLibraryJson = useCallback((rawJson: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawJson);
      const data = parsed?.data ?? parsed;
      if (!data || typeof data !== 'object') {
        return { ok: false, message: 'Định dạng JSON không hợp lệ.' };
      }
      setLibrary((prev) => ({
        bookmarkedProtocols: Array.from(
          new Set([
            ...prev.bookmarkedProtocols,
            ...(Array.isArray(data.bookmarkedProtocols) ? data.bookmarkedProtocols : []),
          ])
        ),
        bookmarkedSequences: Array.from(
          new Set([
            ...prev.bookmarkedSequences,
            ...(Array.isArray(data.bookmarkedSequences) ? data.bookmarkedSequences : []),
          ])
        ),
        protocolNotes: {
          ...prev.protocolNotes,
          ...(data.protocolNotes && typeof data.protocolNotes === 'object' ? data.protocolNotes : {}),
        },
        customProtocols: [
          ...prev.customProtocols,
          ...(Array.isArray(data.customProtocols)
            ? data.customProtocols.filter(
                (incoming: MRIProtocol) =>
                  incoming?.id && !prev.customProtocols.some((p) => p.id === incoming.id)
              )
            : []),
        ],
        savedLabPresets: [
          ...prev.savedLabPresets,
          ...(Array.isArray(data.savedLabPresets)
            ? data.savedLabPresets.filter(
                (incoming: SavedLabPreset) =>
                  incoming?.id && !prev.savedLabPresets.some((p) => p.id === incoming.id)
              )
            : []),
        ],
      }));
      return { ok: true, message: 'Đã nhập và hợp nhất dữ liệu thành công!' };
    } catch {
      return { ok: false, message: 'Không thể đọc tệp JSON. Vui lòng kiểm tra lại cấu trúc.' };
    }
  }, []);

  return {
    library,
    toggleProtocolBookmark,
    toggleSequenceBookmark,
    setProtocolNote,
    saveCustomProtocol,
    deleteCustomProtocol,
    saveLabPreset,
    deleteLabPreset,
    exportLibraryJson,
    importLibraryJson,
  };
}
