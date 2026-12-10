import { useEffect, useMemo, useState } from 'react';
import { MRI_PROTOCOLS } from '@/data/protocols';
import { DEFAULT_BASELINE_PARAMS } from '@/lib/mri-physics';
import type { PhysicsParams } from '@/types/mri';
import { useUserLibrary } from '@/hooks/useUserLibrary';
import { AppShell, type MainTab } from '@/components/layout/AppShell';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { ProtocolBrowser } from '@/components/protocols/ProtocolBrowser';
import { SequenceExplorer, type SequenceSubTab } from '@/components/sequences/SequenceExplorer';
import { ParameterLab } from '@/components/lab/ParameterLab';
import { MyLibrary } from '@/components/library/MyLibrary';

const THEME_STORAGE_KEY = 'mri_assistant_theme_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('protocols');
  const [selectedProtocolId, setSelectedProtocolId] = useState<string | null>(null);
  const [selectedSequenceId, setSelectedSequenceId] = useState<string | null>('t2-flair');
  const [sequenceSubTab, setSequenceSubTab] = useState<SequenceSubTab>('catalog');
  const [labParams, setLabParams] = useState<PhysicsParams>(DEFAULT_BASELINE_PARAMS);
  const [labActiveLabel, setLabActiveLabel] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved ? saved === 'dark' : true; // Dark-first PACS default
  });

  const {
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
  } = useUserLibrary();

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const allProtocols = useMemo(
    () => [...library.customProtocols, ...MRI_PROTOCOLS],
    [library.customProtocols]
  );

  const libraryCount =
    library.customProtocols.length +
    library.savedLabPresets.length +
    library.bookmarkedProtocols.length +
    library.bookmarkedSequences.length;

  const handleOpenSequence = (sequenceId: string) => {
    setSelectedSequenceId(sequenceId);
    setSequenceSubTab('catalog');
    setActiveTab('sequences');
  };

  const handleOpenInLab = (preset: Partial<PhysicsParams>, label: string) => {
    setLabParams((prev) => ({ ...prev, ...preset }));
    setLabActiveLabel(label);
    setActiveTab('lab');
  };

  const handleOpenProtocol = (protocolId: string) => {
    setSelectedProtocolId(protocolId);
    setActiveTab('protocols');
  };

  return (
    <>
      <AppShell
        activeTab={activeTab}
        isDark={isDark}
        libraryCount={libraryCount}
        protocolCount={allProtocols.length}
        onTabChange={(tab) => setActiveTab(tab)}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onOpenSearch={() => setSearchOpen(true)}
      >
        {activeTab === 'protocols' && (
          <ProtocolBrowser
            allProtocols={allProtocols}
            selectedProtocolId={selectedProtocolId}
            bookmarkedIds={library.bookmarkedProtocols}
            protocolNotes={library.protocolNotes}
            onSelectProtocol={setSelectedProtocolId}
            onToggleBookmark={toggleProtocolBookmark}
            onSaveNote={setProtocolNote}
            onSaveCustomProtocol={saveCustomProtocol}
            onDeleteCustomProtocol={deleteCustomProtocol}
            onOpenSequence={handleOpenSequence}
            onOpenInLab={handleOpenInLab}
          />
        )}

        {activeTab === 'sequences' && (
          <SequenceExplorer
            selectedSequenceId={selectedSequenceId}
            bookmarkedIds={library.bookmarkedSequences}
            subTab={sequenceSubTab}
            onSubTabChange={setSequenceSubTab}
            onSelectSequence={setSelectedSequenceId}
            onToggleBookmark={toggleSequenceBookmark}
            onOpenInLab={handleOpenInLab}
          />
        )}

        {activeTab === 'lab' && (
          <ParameterLab
            params={labParams}
            activeLabel={labActiveLabel}
            savedPresets={library.savedLabPresets}
            onChangeParams={(next) => setLabParams(next)}
            onSavePreset={(name, p) => saveLabPreset(name, p)}
          />
        )}

        {activeTab === 'library' && (
          <MyLibrary
            library={library}
            allProtocols={allProtocols}
            onOpenProtocol={handleOpenProtocol}
            onOpenSequence={handleOpenSequence}
            onOpenLabPreset={(p, name) => handleOpenInLab(p, name)}
            onDeleteCustomProtocol={deleteCustomProtocol}
            onDeleteLabPreset={deleteLabPreset}
            onExportJson={exportLibraryJson}
            onImportJson={importLibraryJson}
          />
        )}
      </AppShell>

      <CommandPalette
        open={searchOpen}
        allProtocols={allProtocols}
        onClose={() => setSearchOpen(false)}
        onSelectProtocol={handleOpenProtocol}
        onSelectSequence={handleOpenSequence}
        onOpenVendorTable={() => {
          setSequenceSubTab('vendors');
          setActiveTab('sequences');
        }}
      />
    </>
  );
}
