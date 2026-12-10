import { useMemo, useState } from 'react';
import {
  Search,
  Star,
  FlaskConical,
  ArrowLeftRight,
  Building2,
  Layers,
  CheckCircle2,
  AlertCircle,
  Cpu,
} from 'lucide-react';
import {
  PULSE_SEQUENCES,
  SEQUENCE_CATEGORY_LABELS,
  SIGNAL_META,
  TISSUE_LABELS,
} from '@/data/sequences';
import type { PhysicsParams, SequenceCategory } from '@/types/mri';
import { SequenceCompare } from './SequenceCompare';
import { VendorAcronymTable } from './VendorAcronymTable';
import { cn } from '@/lib/utils';

export type SequenceSubTab = 'catalog' | 'compare' | 'vendors';

interface SequenceExplorerProps {
  selectedSequenceId: string | null;
  bookmarkedIds: string[];
  subTab: SequenceSubTab;
  onSubTabChange: (tab: SequenceSubTab) => void;
  onSelectSequence: (id: string | null) => void;
  onToggleBookmark: (id: string) => void;
  onOpenInLab: (preset: Partial<PhysicsParams>, label: string) => void;
}

export function SequenceExplorer({
  selectedSequenceId,
  bookmarkedIds,
  subTab,
  onSubTabChange,
  onSelectSequence,
  onToggleBookmark,
  onOpenInLab,
}: SequenceExplorerProps) {
  const [category, setCategory] = useState<SequenceCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const activeSequence = useMemo(
    () =>
      PULSE_SEQUENCES.find((s) => s.id === selectedSequenceId) ?? PULSE_SEQUENCES[0],
    [selectedSequenceId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PULSE_SEQUENCES.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (!q) return true;
      return (
        s.code.toLowerCase().includes(q) ||
        s.nameVi.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.shortDesc.toLowerCase().includes(q) ||
        Object.values(s.vendorNames).some((v) => v.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-5">
      {/* Header & Sub-tabs */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Tra cứu Chuỗi xung & Quy đổi Hãng máy
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Bản chất vật lý, cường độ tín hiệu các mô, so sánh trực tiếp và từ điển Siemens / GE / Philips / Canon.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 dark:bg-[#0f1724] border border-slate-200 dark:border-[#1e2d42] p-1">
          <button
            type="button"
            onClick={() => onSubTabChange('catalog')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
              subTab === 'catalog'
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            )}
          >
            <Layers className="w-3.5 h-3.5" /> 14 Chuỗi xung
          </button>
          <button
            type="button"
            onClick={() => onSubTabChange('compare')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
              subTab === 'compare'
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            )}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" /> So sánh 2 chuỗi
          </button>
          <button
            type="button"
            onClick={() => onSubTabChange('vendors')}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
              subTab === 'vendors'
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            )}
          >
            <Building2 className="w-3.5 h-3.5" /> Quy đổi 4 Hãng
          </button>
        </div>
      </div>

      {subTab === 'compare' && (
        <SequenceCompare
          initialLeftId={activeSequence.id}
          initialRightId={activeSequence.id === 'stir' ? 't2-flair' : 'stir'}
          onOpenInLab={onOpenInLab}
        />
      )}

      {subTab === 'vendors' && <VendorAcronymTable />}

      {subTab === 'catalog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left list */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm chuỗi xung (FLAIR, SWI, SPACE, LAVA, STIR...)"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors',
                  category === 'all'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-500'
                    : 'bg-white dark:bg-[#0f1724] border-slate-200 dark:border-[#1e2d42] text-slate-600 dark:text-slate-300'
                )}
              >
                Tất cả ({PULSE_SEQUENCES.length})
              </button>
              {(Object.keys(SEQUENCE_CATEGORY_LABELS) as SequenceCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors',
                    category === cat
                      ? 'bg-cyan-500 text-slate-950 border-cyan-500'
                      : 'bg-white dark:bg-[#0f1724] border-slate-200 dark:border-[#1e2d42] text-slate-600 dark:text-slate-300'
                  )}
                >
                  {SEQUENCE_CATEGORY_LABELS[cat].split('(')[0].trim()}
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
              {filtered.map((seq) => {
                const selected = seq.id === activeSequence.id;
                const bookmarked = bookmarkedIds.includes(seq.id);
                return (
                  <div
                    key={seq.id}
                    onClick={() => onSelectSequence(seq.id)}
                    className={cn(
                      'cursor-pointer rounded-xl border p-3.5 transition-all',
                      selected
                        ? 'bg-cyan-500/10 border-cyan-500 shadow-sm'
                        : 'bg-white dark:bg-[#0f1724] border-slate-200 dark:border-[#1e2d42] hover:border-cyan-500/50'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded font-mono-num text-[11px] font-bold bg-slate-900 text-cyan-300 dark:bg-[#152033]">
                        {seq.code}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono-num text-slate-500">
                          {seq.typicalParams.tr15T.split('(')[0]}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleBookmark(seq.id);
                          }}
                          className="p-0.5"
                        >
                          <Star
                            className={cn(
                              'w-3.5 h-3.5',
                              bookmarked ? 'text-amber-400 fill-amber-400' : 'text-slate-400'
                            )}
                          />
                        </button>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-1.5">
                      {seq.nameVi}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                      {seq.shortDesc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Detail Panel */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-5 space-y-5 sticky top-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md font-mono-num text-xs font-bold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
                    {activeSequence.code}
                  </span>
                  <span className="text-xs text-slate-500">
                    {SEQUENCE_CATEGORY_LABELS[activeSequence.category]}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-2">
                  {activeSequence.nameVi}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{activeSequence.nameEn}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSubTabChange('compare')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-[#243650] text-slate-700 dark:text-slate-200 hover:border-cyan-500/50"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" /> So sánh
                </button>
                <button
                  type="button"
                  onClick={() => onOpenInLab(activeSequence.labPreset, activeSequence.code)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950"
                >
                  <FlaskConical className="w-3.5 h-3.5" /> Mô phỏng tại Lab
                </button>
              </div>
            </div>

            {/* Physics mechanism */}
            <div className="rounded-xl bg-slate-50 dark:bg-[#0b1220] border border-slate-200/70 dark:border-[#1a2639] p-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-1">
                Cơ chế tạo tương phản (Physics)
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeSequence.physicsMechanism}
              </p>
            </div>

            {/* Typical Params + 3T Note */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1220] border border-slate-200/70 dark:border-[#1a2639]">
                <div className="text-[10px] text-slate-500">TR chuẩn (1.5T)</div>
                <div className="font-mono-num font-bold text-slate-900 dark:text-white mt-0.5">
                  {activeSequence.typicalParams.tr15T}
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1220] border border-slate-200/70 dark:border-[#1a2639]">
                <div className="text-[10px] text-slate-500">TE chuẩn (1.5T)</div>
                <div className="font-mono-num font-bold text-slate-900 dark:text-white mt-0.5">
                  {activeSequence.typicalParams.te15T}
                </div>
              </div>
              {activeSequence.typicalParams.ti && (
                <div className="p-2.5 rounded-xl bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-500/30 col-span-2">
                  <div className="text-[10px] text-cyan-700 dark:text-cyan-400">TI (Inversion Time)</div>
                  <div className="font-mono-num font-bold text-cyan-900 dark:text-cyan-200 mt-0.5">
                    {activeSequence.typicalParams.ti}
                  </div>
                </div>
              )}
              {activeSequence.typicalParams.flipAngle && (
                <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/30 col-span-2">
                  <div className="text-[10px] text-indigo-700 dark:text-indigo-400">Flip Angle (α)</div>
                  <div className="font-mono-num font-bold text-indigo-900 dark:text-indigo-200 mt-0.5">
                    {activeSequence.typicalParams.flipAngle}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-500/30 p-3 flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200">
              <Cpu className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Lưu ý khi chạy máy 3.0T: </span>
                {activeSequence.typicalParams.notes3T}
              </div>
            </div>

            {/* Vendor Names Strip */}
            <div>
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                Tên gọi tương ứng trên các hãng máy:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {[
                  { vendor: 'Siemens', value: activeSequence.vendorNames.siemens, color: 'text-cyan-500' },
                  { vendor: 'GE HealthCare', value: activeSequence.vendorNames.ge, color: 'text-indigo-400' },
                  { vendor: 'Philips', value: activeSequence.vendorNames.philips, color: 'text-emerald-400' },
                  { vendor: 'Canon', value: activeSequence.vendorNames.canon, color: 'text-amber-400' },
                ].map((v) => (
                  <div
                    key={v.vendor}
                    className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0b1220] border border-slate-200 dark:border-[#1e2d42]"
                  >
                    <div className={`text-[10px] font-bold uppercase ${v.color}`}>{v.vendor}</div>
                    <div className="font-mono-num font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                      {v.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Grayscale Tissue Signal Grid */}
            <div>
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                Cường độ tín hiệu các mô trên phim (Thang xám MRI):
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TISSUE_LABELS.map((tissue) => {
                  const sig = SIGNAL_META[activeSequence.tissueSignals[tissue.key]];
                  return (
                    <div
                      key={tissue.key}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 dark:bg-[#0b1220] border border-slate-200/70 dark:border-[#1a2639]"
                    >
                      <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate">
                        {tissue.labelVi}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold border border-slate-400/30 shrink-0"
                        style={{ backgroundColor: sig.grayHex, color: sig.textHex }}
                      >
                        {sig.shortVi}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Indications & Pros/Cons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-[#1e2d42] text-xs">
              <div>
                <div className="font-bold text-slate-800 dark:text-slate-100 mb-1.5">
                  Chỉ định lâm sàng nổi bật
                </div>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeSequence.clinicalIndications.map((ind, i) => (
                    <li key={i}>{ind}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-emerald-500 mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ưu điểm
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                    {activeSequence.advantages.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 font-bold text-rose-500 mb-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Hạn chế & Cạm bẫy
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                    {activeSequence.limitations.map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
