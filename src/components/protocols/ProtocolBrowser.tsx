import { useMemo, useState } from 'react';
import {
  Search,
  Star,
  Clock,
  Layers,
  Plus,
  Syringe,
  ChevronRight,
  Brain,
  Activity,
  Bone,
  HeartPulse,
  Shield,
  GitBranch,
} from 'lucide-react';
import type { AnatomicalRegion, MRIProtocol, PhysicsParams } from '@/types/mri';
import { REGION_META } from '@/data/protocols';
import { ProtocolDetail } from './ProtocolDetail';
import { CustomProtocolModal } from './CustomProtocolModal';
import { cn } from '@/lib/utils';

interface ProtocolBrowserProps {
  allProtocols: MRIProtocol[];
  selectedProtocolId: string | null;
  bookmarkedIds: string[];
  protocolNotes: Record<string, string>;
  onSelectProtocol: (id: string | null) => void;
  onToggleBookmark: (id: string) => void;
  onSaveNote: (id: string, note: string) => void;
  onSaveCustomProtocol: (protocol: MRIProtocol) => void;
  onDeleteCustomProtocol: (id: string) => void;
  onOpenSequence: (sequenceId: string) => void;
  onOpenInLab: (preset: Partial<PhysicsParams>, label: string) => void;
}

const REGION_ICONS: Record<AnatomicalRegion, React.ComponentType<{ className?: string }>> = {
  brain: Brain,
  spine: Activity,
  msk: Bone,
  abdomen: HeartPulse,
  pelvis: Shield,
  vascular: GitBranch,
};

export function ProtocolBrowser({
  allProtocols,
  selectedProtocolId,
  bookmarkedIds,
  protocolNotes,
  onSelectProtocol,
  onToggleBookmark,
  onSaveNote,
  onSaveCustomProtocol,
  onDeleteCustomProtocol,
  onOpenSequence,
  onOpenInLab,
}: ProtocolBrowserProps) {
  const [activeRegion, setActiveRegion] = useState<AnatomicalRegion | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalProtocol, setModalProtocol] = useState<MRIProtocol | null | undefined>(undefined);

  const selectedProtocol = useMemo(
    () => allProtocols.find((p) => p.id === selectedProtocolId) ?? null,
    [allProtocols, selectedProtocolId]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProtocols.filter((p) => {
      if (activeRegion !== 'all' && p.region !== activeRegion) return false;
      if (!q) return true;
      return (
        p.titleVi.toLowerCase().includes(q) ||
        p.titleEn.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.coil.toLowerCase().includes(q) ||
        p.pathologyAddons.some(
          (a) => a.nameVi.toLowerCase().includes(q) || a.nameEn.toLowerCase().includes(q)
        ) ||
        p.coreSequences.some((s) => s.sequenceName.toLowerCase().includes(q))
      );
    });
  }, [allProtocols, activeRegion, searchQuery]);

  if (selectedProtocol) {
    return (
      <>
        <ProtocolDetail
          protocol={selectedProtocol}
          isBookmarked={bookmarkedIds.includes(selectedProtocol.id)}
          departmentNote={protocolNotes[selectedProtocol.id] ?? ''}
          onBack={() => onSelectProtocol(null)}
          onToggleBookmark={() => onToggleBookmark(selectedProtocol.id)}
          onSaveNote={(note) => onSaveNote(selectedProtocol.id, note)}
          onDuplicateCustomize={() => setModalProtocol(selectedProtocol)}
          onDeleteCustom={
            selectedProtocol.isCustom
              ? () => {
                  onDeleteCustomProtocol(selectedProtocol.id);
                  onSelectProtocol(null);
                }
              : undefined
          }
          onOpenSequence={onOpenSequence}
          onOpenInLab={onOpenInLab}
        />

        {modalProtocol !== undefined && (
          <CustomProtocolModal
            initialProtocol={modalProtocol}
            onClose={() => setModalProtocol(undefined)}
            onSave={(saved) => {
              onSaveCustomProtocol(saved);
              setModalProtocol(undefined);
              onSelectProtocol(saved.id);
            }}
          />
        )}
      </>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Thư viện Quy trình chụp MRI (Protocols)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tra cứu nhanh chọn Coil, tư thế, định vị 3 mặt phẳng, bộ chuỗi xung chuẩn và mở rộng theo bệnh lý.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalProtocol(null)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" /> Tạo Quy trình Khoa
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveRegion('all')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
              activeRegion === 'all'
                ? 'bg-cyan-500 text-slate-950 border-cyan-500'
                : 'bg-white dark:bg-[#0f1724] border-slate-200 dark:border-[#1e2d42] text-slate-600 dark:text-slate-300 hover:border-cyan-500/40'
            )}
          >
            Tất cả ({allProtocols.length})
          </button>
          {(Object.keys(REGION_META) as AnatomicalRegion[]).map((regionKey) => {
            const meta = REGION_META[regionKey];
            const Icon = REGION_ICONS[regionKey];
            const count = allProtocols.filter((p) => p.region === regionKey).length;
            return (
              <button
                key={regionKey}
                type="button"
                onClick={() => setActiveRegion(regionKey)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
                  activeRegion === regionKey
                    ? 'bg-cyan-500 text-slate-950 border-cyan-500'
                    : 'bg-white dark:bg-[#0f1724] border-slate-200 dark:border-[#1e2d42] text-slate-600 dark:text-slate-300 hover:border-cyan-500/40'
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {meta.shortLabel} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo vùng, bệnh lý (Đột quỵ, ACL, PI-RADS...)"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((protocol) => {
          const meta = REGION_META[protocol.region];
          const Icon = REGION_ICONS[protocol.region];
          const bookmarked = bookmarkedIds.includes(protocol.id);
          const hasNote = Boolean(protocolNotes[protocol.id]?.trim());

          return (
            <div
              key={protocol.id}
              onClick={() => onSelectProtocol(protocol.id)}
              className="group cursor-pointer rounded-2xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] hover:border-cyan-500/60 dark:hover:border-cyan-400/60 p-4 flex flex-col justify-between transition-all hover:shadow-lg hover:shadow-cyan-500/5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                      meta.accentClass
                    )}
                  >
                    <Icon className="w-3 h-3" /> {meta.shortLabel}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {protocol.isCustom && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-500/15 text-purple-400">
                        Khoa
                      </span>
                    )}
                    {hasNote && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-cyan-500/15 text-cyan-400">
                        Ghi chú
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBookmark(protocol.id);
                      }}
                      className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-[#1a263a]"
                      title="Đánh dấu yêu thích"
                    >
                      <Star
                        className={cn(
                          'w-4 h-4',
                          bookmarked ? 'text-amber-400 fill-amber-400' : 'text-slate-400'
                        )}
                      />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-cyan-500 transition-colors">
                  {protocol.titleVi}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{protocol.titleEn}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 line-clamp-2 leading-relaxed">
                  {protocol.summary}
                </p>

                {/* Pathology tags */}
                {protocol.pathologyAddons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {protocol.pathologyAddons.slice(0, 3).map((a) => (
                      <span
                        key={a.id}
                        className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-[#152033] text-slate-600 dark:text-slate-300"
                      >
                        + {a.nameVi.split('(')[0].trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1a2639] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-3 font-mono-num">
                  <span className="inline-flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-cyan-500" /> {protocol.coreSequences.length} xung
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" /> {protocol.estimatedTotalTime}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Syringe
                      className={cn(
                        'w-3.5 h-3.5',
                        protocol.contrast.required === 'Bắt buộc'
                          ? 'text-rose-400'
                          : protocol.contrast.required === 'Tùy bệnh lý'
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                      )}
                    />
                    {protocol.contrast.required === 'Bắt buộc' ? '+C' : protocol.contrast.required === 'Tùy bệnh lý' ? '±C' : '0C'}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#243650] p-10 text-center">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Không tìm thấy quy trình nào khớp với từ khóa "{searchQuery}".
          </p>
        </div>
      )}

      {modalProtocol !== undefined && (
        <CustomProtocolModal
          initialProtocol={modalProtocol}
          onClose={() => setModalProtocol(undefined)}
          onSave={(saved) => {
            onSaveCustomProtocol(saved);
            setModalProtocol(undefined);
            onSelectProtocol(saved.id);
          }}
        />
      )}
    </div>
  );
}
