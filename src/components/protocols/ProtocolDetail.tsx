import { useState } from 'react';
import {
  ArrowLeft,
  Star,
  Printer,
  Copy,
  Clock,
  Cpu,
  UserCheck,
  Syringe,
  AlertTriangle,
  FlaskConical,
  BookOpen,
  PlusCircle,
  CheckCircle2,
  StickyNote,
  Edit3,
  Trash2,
} from 'lucide-react';
import type { MRIProtocol, PhysicsParams, ProtocolSequenceRow } from '@/types/mri';
import { REGION_META } from '@/data/protocols';
import { SlicePositioningDiagram } from './SlicePositioningDiagram';
import { cn } from '@/lib/utils';

interface ProtocolDetailProps {
  protocol: MRIProtocol;
  isBookmarked: boolean;
  departmentNote: string;
  onBack: () => void;
  onToggleBookmark: () => void;
  onSaveNote: (note: string) => void;
  onDuplicateCustomize: () => void;
  onDeleteCustom?: () => void;
  onOpenSequence: (sequenceId: string) => void;
  onOpenInLab: (preset: Partial<PhysicsParams>, label: string) => void;
}

export function ProtocolDetail({
  protocol,
  isBookmarked,
  departmentNote,
  onBack,
  onToggleBookmark,
  onSaveNote,
  onDuplicateCustomize,
  onDeleteCustom,
  onOpenSequence,
  onOpenInLab,
}: ProtocolDetailProps) {
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const regionMeta = REGION_META[protocol.region];

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const activeAddons = protocol.pathologyAddons.filter((a) => selectedAddonIds.includes(a.id));
  const combinedSequences: (ProtocolSequenceRow & { addonName?: string })[] = [
    ...protocol.coreSequences,
    ...activeAddons.flatMap((addon) =>
      addon.addedSequences.map((seq) => ({ ...seq, addonName: addon.nameVi }))
    ),
  ];

  return (
    <div className="space-y-5 print-sheet">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-cyan-500 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại danh sách quy trình
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleBookmark}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
              isBookmarked
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-500'
                : 'bg-white dark:bg-[#0f1724] border-slate-200 dark:border-[#1e2d42] text-slate-600 dark:text-slate-300 hover:border-amber-500/40'
            )}
          >
            <Star className={cn('w-3.5 h-3.5', isBookmarked && 'fill-amber-400')} />
            {isBookmarked ? 'Đã lưu yêu thích' : 'Yêu thích'}
          </button>

          <button
            type="button"
            onClick={onDuplicateCustomize}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#0f1724] border border-slate-200 dark:border-[#1e2d42] text-slate-700 dark:text-slate-200 hover:border-cyan-500/50"
          >
            {protocol.isCustom ? <Edit3 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {protocol.isCustom ? 'Chỉnh sửa' : 'Nhân bản cho Khoa'}
          </button>

          {protocol.isCustom && onDeleteCustom && (
            <button
              type="button"
              onClick={onDeleteCustom}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/10 border border-rose-500/30 text-rose-500 hover:bg-rose-500/20"
            >
              <Trash2 className="w-3.5 h-3.5" /> Xóa
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950"
          >
            <Printer className="w-3.5 h-3.5" /> In phiếu quy trình
          </button>
        </div>
      </div>

      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-5">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-semibold border', regionMeta.accentClass)}>
            {regionMeta.labelVi}
          </span>
          {protocol.isCustom && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/15 text-purple-400 border border-purple-500/30">
              Quy trình tùy chỉnh của Khoa
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs font-mono-num text-slate-500 dark:text-slate-400 ml-auto">
            <Clock className="w-3.5 h-3.5 text-cyan-500" /> {protocol.estimatedTotalTime}
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{protocol.titleVi}</h1>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{protocol.titleEn}</p>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">{protocol.summary}</p>

        {/* Quick Hardware / Positioning Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-200 dark:border-[#1e2d42]">
          <div className="rounded-xl bg-slate-50 dark:bg-[#0b1220] p-3 border border-slate-200/70 dark:border-[#1a2639]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400 mb-1">
              <Cpu className="w-3.5 h-3.5" /> Coil & Từ trường khuyên dùng
            </div>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{protocol.coil}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{protocol.fieldRecommendation}</p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#0b1220] p-3 border border-slate-200/70 dark:border-[#1a2639]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              <UserCheck className="w-3.5 h-3.5" /> Tư thế bệnh nhân
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{protocol.patientPosition}</p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#0b1220] p-3 border border-slate-200/70 dark:border-[#1a2639]">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Chuẩn bị trước khi chụp
            </div>
            <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
              {protocol.patientPrep.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Interactive Slice Positioning SVG */}
      <SlicePositioningDiagram region={protocol.region} guides={protocol.sliceGuides} />

      {/* Pathology Add-on Selector */}
      {protocol.pathologyAddons.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4">
          <div className="flex items-center gap-2 mb-2.5">
            <PlusCircle className="w-4 h-4 text-cyan-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Mở rộng chuỗi xung theo Bệnh lý lâm sàng (Click để thêm vào bảng bên dưới)
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {protocol.pathologyAddons.map((addon) => {
              const active = selectedAddonIds.includes(addon.id);
              return (
                <button
                  key={addon.id}
                  type="button"
                  onClick={() => toggleAddon(addon.id)}
                  className={cn(
                    'px-3 py-2 rounded-lg text-xs font-semibold border transition-all text-left flex items-center gap-2',
                    active
                      ? 'bg-cyan-500/15 border-cyan-400 text-cyan-700 dark:text-cyan-200 shadow-sm'
                      : 'bg-slate-50 dark:bg-[#0b1220] border-slate-200 dark:border-[#1e2d42] text-slate-700 dark:text-slate-300 hover:border-cyan-500/40'
                  )}
                >
                  <span>{active ? '✓' : '+'} {addon.nameVi}</span>
                  {addon.requiresContrast && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-rose-500/15 text-rose-500 dark:text-rose-300 border border-rose-500/30">
                      +C
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeAddons.length > 0 && (
            <div className="mt-3 space-y-2">
              {activeAddons.map((addon) => (
                <div
                  key={addon.id}
                  className="rounded-lg bg-amber-50 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-500/30 px-3 py-2 text-xs text-amber-950 dark:text-amber-200"
                >
                  <span className="font-bold">{addon.nameVi}: </span>
                  {addon.triggerNote}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sequences Table */}
      <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-[#1e2d42] bg-slate-50/70 dark:bg-[#0b1220]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Bảng Chuỗi xung & Thông số gợi ý ({combinedSequences.length} chuỗi)
          </h3>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 no-print">
            Bấm vào nút Lab để mô phỏng thông số trực tiếp
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#1e2d42] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-[#0c1423]">
                <th className="py-2.5 px-3">Mặt phẳng</th>
                <th className="py-2.5 px-3">Chuỗi xung</th>
                <th className="py-2.5 px-3">TR / TE / TI</th>
                <th className="py-2.5 px-3">Lát / Khe</th>
                <th className="py-2.5 px-3">FOV & Ma trận</th>
                <th className="py-2.5 px-3">TG</th>
                <th className="py-2.5 px-3">Mục đích chẩn đoán</th>
                <th className="py-2.5 px-3 text-right no-print">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#172336]">
              {combinedSequences.map((row) => (
                <tr
                  key={row.id}
                  className={cn(
                    'hover:bg-slate-50 dark:hover:bg-[#131e30] transition-colors',
                    row.addonName && 'bg-cyan-50/40 dark:bg-cyan-950/15'
                  )}
                >
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded font-mono-num text-[11px] font-semibold bg-slate-100 dark:bg-[#18253a] text-slate-700 dark:text-cyan-300">
                      {row.plane}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 flex-wrap">
                      <span>{row.sequenceName}</span>
                      {row.isContrast && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-500 border border-rose-500/30">
                          +C
                        </span>
                      )}
                    </div>
                    {row.addonName && (
                      <div className="text-[10px] text-cyan-600 dark:text-cyan-400 mt-0.5">
                        Bổ sung: {row.addonName}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono-num text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {row.trTe}
                  </td>
                  <td className="py-3 px-3 font-mono-num text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {row.sliceGap}
                  </td>
                  <td className="py-3 px-3 font-mono-num text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    <div>FOV {row.fov}</div>
                    <div className="text-[11px] text-slate-500">{row.matrix}</div>
                  </td>
                  <td className="py-3 px-3 font-mono-num font-semibold text-cyan-600 dark:text-cyan-400 whitespace-nowrap">
                    {row.estTime}
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 max-w-xs leading-relaxed">
                    {row.purpose}
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap no-print">
                    <div className="inline-flex items-center gap-1.5">
                      {row.sequenceId && (
                        <button
                          type="button"
                          onClick={() => onOpenSequence(row.sequenceId!)}
                          className="p-1.5 rounded-md border border-slate-200 dark:border-[#243650] text-slate-600 dark:text-slate-300 hover:text-cyan-500 hover:border-cyan-500/50"
                          title="Xem chi tiết chuỗi xung"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {row.labPreset && (
                        <button
                          type="button"
                          onClick={() => onOpenInLab(row.labPreset!, `${protocol.titleVi} — ${row.sequenceName}`)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/25 border border-cyan-500/30 font-semibold text-[11px]"
                          title="Mở thông số trong Parameter Lab"
                        >
                          <FlaskConical className="w-3 h-3" /> Lab
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contrast & Console Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Syringe className="w-4 h-4 text-rose-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Phác đồ Thuốc đối quang từ (Contrast)
              </h3>
            </div>
            <span
              className={cn(
                'px-2 py-0.5 rounded-full text-[11px] font-semibold border',
                protocol.contrast.required === 'Bắt buộc'
                  ? 'bg-rose-500/15 text-rose-500 border-rose-500/30'
                  : protocol.contrast.required === 'Tùy bệnh lý'
                    ? 'bg-amber-500/15 text-amber-500 border-amber-500/30'
                    : 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
              )}
            >
              {protocol.contrast.required}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0b1220]">
              <div className="text-[11px] text-slate-500">Liều lượng</div>
              <div className="font-mono-num font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                {protocol.contrast.dose}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0b1220]">
              <div className="text-[11px] text-slate-500">Tốc độ bơm & Đuổi muối</div>
              <div className="font-mono-num font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                {protocol.contrast.injectionRate}
              </div>
              <div className="text-[11px] text-slate-500">{protocol.contrast.salineFlush}</div>
            </div>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
            <div className="font-semibold text-slate-800 dark:text-slate-200">Thời điểm chụp (Timing):</div>
            <ul className="list-disc pl-4 space-y-1">
              {protocol.contrast.timingPhases.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg bg-rose-50 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-500/30 p-2.5 text-xs text-rose-900 dark:text-rose-200">
            <span className="font-semibold">Lưu ý an toàn: </span>
            {protocol.contrast.safetyReminder}
          </div>
        </div>

        <div className="space-y-4">
          {/* Console Tips */}
          <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4">
            <div className="flex items-center gap-2 mb-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Mẹo tối ưu & Xử lý lỗi tại bàn điều khiển
              </h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {protocol.consoleTips.map((tip, i) => (
                <li
                  key={i}
                  className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#0b1220] border border-slate-200/70 dark:border-[#1a2639]"
                >
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {/* Department Notes (LocalStorage) */}
          <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-cyan-500" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Ghi chú riêng của Khoa / Phòng máy
                </h3>
              </div>
              <span className="text-[11px] text-emerald-500 font-medium">Tự động lưu</span>
            </div>
            <textarea
              rows={3}
              value={departmentNote}
              onChange={(e) => onSaveNote(e.target.value)}
              placeholder="Ghi chú thông số riêng cho máy tại khoa bạn (VD: Máy Siemens 1.5T Phòng 1 đặt FOV 220, tên protocol trên máy là BRAIN_STROKE_V2)..."
              className="w-full rounded-lg border border-slate-200 dark:border-[#243650] bg-slate-50 dark:bg-[#080d16] px-3 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
