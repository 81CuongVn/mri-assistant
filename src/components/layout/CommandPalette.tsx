import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, FileText, Layers, Building2, X } from 'lucide-react';
import type { MRIProtocol } from '@/types/mri';
import { PULSE_SEQUENCES, VENDOR_ACRONYMS } from '@/data/sequences';
import { REGION_META } from '@/data/protocols';

interface CommandPaletteProps {
  open: boolean;
  allProtocols: MRIProtocol[];
  onClose: () => void;
  onSelectProtocol: (id: string) => void;
  onSelectSequence: (id: string) => void;
  onOpenVendorTable: () => void;
}

export function CommandPalette({
  open,
  allProtocols,
  onClose,
  onSelectProtocol,
  onSelectSequence,
  onOpenVendorTable,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const protocols = allProtocols
      .filter((p) => {
        if (!q) return true;
        return (
          p.titleVi.toLowerCase().includes(q) ||
          p.titleEn.toLowerCase().includes(q) ||
          p.pathologyAddons.some(
            (a) => a.nameVi.toLowerCase().includes(q) || a.nameEn.toLowerCase().includes(q)
          )
        );
      })
      .slice(0, 5);

    const sequences = PULSE_SEQUENCES.filter((s) => {
      if (!q) return true;
      return (
        s.code.toLowerCase().includes(q) ||
        s.nameVi.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        Object.values(s.vendorNames).some((v) => v.toLowerCase().includes(q))
      );
    }).slice(0, 5);

    const vendors = q
      ? VENDOR_ACRONYMS.filter(
          (v) =>
            v.genericName.toLowerCase().includes(q) ||
            v.siemens.toLowerCase().includes(q) ||
            v.ge.toLowerCase().includes(q) ||
            v.philips.toLowerCase().includes(q) ||
            v.canon.toLowerCase().includes(q)
        ).slice(0, 4)
      : [];

    return { protocols, sequences, vendors };
  }, [query, allProtocols]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] bg-slate-950/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-[#243650] bg-white dark:bg-[#0f1724] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-[#1e2d42]">
          <Search className="w-4 h-4 text-cyan-500 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm nhanh quy trình, bệnh lý, chuỗi xung, tên hãng (VD: Đột quỵ, PI-RADS, SPACE, CUBE, VIBE, STIR)..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {results.protocols.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Quy trình chụp MRI
              </div>
              <div className="space-y-1">
                {results.protocols.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectProtocol(p.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left hover:bg-cyan-500/10 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-cyan-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {p.titleVi}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{p.titleEn}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-[#152033] text-slate-500 dark:text-slate-300 shrink-0">
                      {REGION_META[p.region].shortLabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.sequences.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Chuỗi xung MRI
              </div>
              <div className="space-y-1">
                {results.sequences.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      onSelectSequence(s.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left hover:bg-cyan-500/10 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Layers className="w-4 h-4 text-indigo-400 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          <span className="font-mono-num text-cyan-500 mr-1.5">{s.code}</span>
                          {s.nameVi}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          Siemens: {s.vendorNames.siemens} | GE: {s.vendorNames.ge} | Philips: {s.vendorNames.philips}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.vendors.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Từ điển Quy đổi Hãng máy
              </div>
              <div className="space-y-1">
                {results.vendors.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onOpenVendorTable();
                      onClose();
                    }}
                    className="w-full flex items-start gap-2.5 px-3 py-2 rounded-xl text-left hover:bg-cyan-500/10 transition-colors"
                  >
                    <Building2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {v.genericName}
                      </div>
                      <div className="font-mono-num text-[11px] text-slate-500 mt-0.5">
                        Siemens: <span className="text-cyan-400">{v.siemens}</span> • GE:{' '}
                        <span className="text-indigo-400">{v.ge}</span> • Philips:{' '}
                        <span className="text-emerald-400">{v.philips}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.protocols.length === 0 &&
            results.sequences.length === 0 &&
            results.vendors.length === 0 && (
              <div className="py-8 text-center text-xs text-slate-500">
                Không có kết quả nào cho "{query}".
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
