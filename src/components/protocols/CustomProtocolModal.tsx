import { useState } from 'react';
import { X, Plus, Trash2, Save } from 'lucide-react';
import type { AnatomicalRegion, MRIProtocol, PlaneType, ProtocolSequenceRow } from '@/types/mri';
import { REGION_META } from '@/data/protocols';

interface CustomProtocolModalProps {
  initialProtocol?: MRIProtocol | null;
  onClose: () => void;
  onSave: (protocol: MRIProtocol) => void;
}

const PLANES: PlaneType[] = ['Axial', 'Sagittal', 'Coronal', 'Oblique', '3D'];

export function CustomProtocolModal({
  initialProtocol,
  onClose,
  onSave,
}: CustomProtocolModalProps) {
  const isEditingExistingCustom = Boolean(initialProtocol?.isCustom);

  const [region, setRegion] = useState<AnatomicalRegion>(initialProtocol?.region ?? 'brain');
  const [titleVi, setTitleVi] = useState(
    initialProtocol
      ? isEditingExistingCustom
        ? initialProtocol.titleVi
        : `${initialProtocol.titleVi} (Bản khoa)`
      : ''
  );
  const [titleEn, setTitleEn] = useState(initialProtocol?.titleEn ?? '');
  const [summary, setSummary] = useState(initialProtocol?.summary ?? '');
  const [coil, setCoil] = useState(initialProtocol?.coil ?? '');
  const [estimatedTotalTime, setEstimatedTotalTime] = useState(
    initialProtocol?.estimatedTotalTime ?? '15 – 20 phút'
  );
  const [fieldRecommendation, setFieldRecommendation] = useState(
    initialProtocol?.fieldRecommendation ?? '1.5T / 3.0T'
  );
  const [patientPosition, setPatientPosition] = useState(
    initialProtocol?.patientPosition ?? 'Nằm ngửa (Supine), cố định thoải mái.'
  );
  const [sequences, setSequences] = useState<ProtocolSequenceRow[]>(
    initialProtocol?.coreSequences?.length
      ? initialProtocol.coreSequences.map((s) => ({ ...s }))
      : [
          {
            id: `seq-${Date.now()}`,
            plane: 'Axial',
            sequenceName: 'T2W FSE',
            trTe: 'TR 4000 / TE 100 ms',
            sliceGap: '4.0 mm / 0.4 mm',
            fov: '230 mm',
            matrix: '320 × 256',
            estTime: '2:30',
            purpose: 'Đánh giá tổng quan tổn thương và dịch.',
          },
        ]
  );

  const addSequenceRow = () => {
    setSequences((prev) => [
      ...prev,
      {
        id: `seq-${Date.now()}-${prev.length}`,
        plane: 'Axial',
        sequenceName: '',
        trTe: 'TR / TE',
        sliceGap: '4.0 mm / 0.4 mm',
        fov: '230 mm',
        matrix: '256 × 204',
        estTime: '2:30',
        purpose: '',
      },
    ]);
  };

  const updateRow = (index: number, patch: Partial<ProtocolSequenceRow>) => {
    setSequences((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const removeRow = (index: number) => {
    setSequences((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleVi.trim()) return;

    const protocol: MRIProtocol = {
      id: isEditingExistingCustom && initialProtocol ? initialProtocol.id : `custom-${Date.now()}`,
      region,
      titleVi: titleVi.trim(),
      titleEn: titleEn.trim() || 'Custom Department Protocol',
      summary: summary.trim() || 'Quy trình chụp MRI tùy biến theo chuẩn thực hành của khoa.',
      estimatedTotalTime: estimatedTotalTime.trim() || '15 – 20 phút',
      fieldRecommendation: fieldRecommendation.trim() || '1.5T / 3.0T',
      coil: coil.trim() || 'Phased Array Coil chuẩn',
      patientPosition: patientPosition.trim(),
      patientPrep: initialProtocol?.patientPrep ?? [
        'Sàng lọc an toàn từ trường & tháo vật kim loại',
        'Hướng dẫn bệnh nhân nằm yên, đeo nút tai chống ồn',
      ],
      sliceGuides: initialProtocol?.sliceGuides ?? [
        {
          plane: 'Axial',
          referenceLine: 'Căn chuẩn theo mốc giải phẫu vùng khảo sát.',
          angulation: 'Theo trục chuẩn của khoa.',
          coverage: 'Phủ toàn bộ vùng quan tâm.',
          phaseDirection: 'Chọn chiều tránh nhiễu chuyển động/mạch đập.',
          keyTip: 'Kiểm tra kỹ độ đồng nhất xóa mỡ và vùng phủ trước khi chạy.',
        },
      ],
      coreSequences: sequences.filter((s) => s.sequenceName.trim().length > 0),
      pathologyAddons: initialProtocol?.pathologyAddons ?? [],
      contrast: initialProtocol?.contrast ?? {
        required: 'Tùy bệnh lý',
        agent: 'Macrocyclic GBCA',
        dose: '0.1 mmol/kg',
        injectionRate: '2.0 ml/s',
        salineFlush: '20 ml NaCl 0.9%',
        timingPhases: ['T1 Fat-Sat sau tiêm'],
        safetyReminder: 'Kiểm tra chức năng thận eGFR theo quy trình khoa.',
      },
      consoleTips: initialProtocol?.consoleTips ?? [],
      isCustom: true,
      createdAt: initialProtocol?.createdAt ?? new Date().toISOString(),
    };

    onSave(protocol);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-[#1e2d42]">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {isEditingExistingCustom ? 'Chỉnh sửa Quy trình Khoa' : 'Tạo / Nhân bản Quy trình MRI của Khoa'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Lưu trực tiếp trên trình duyệt (LocalStorage) và có thể Xuất JSON chia sẻ cho các máy trạm khác.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#152033]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Tên quy trình (Tiếng Việt) *
              </label>
              <input
                required
                value={titleVi}
                onChange={(e) => setTitleVi(e.target.value)}
                placeholder="VD: MRI Sọ não Đột quỵ nhanh (Máy Siemens 1.5T Phòng 2)"
                className="w-full rounded-lg border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Vùng giải phẫu
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as AnatomicalRegion)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                {Object.entries(REGION_META).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.labelVi}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Tên Tiếng Anh / Mã khoa
              </label>
              <input
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="VD: Fast Stroke Protocol"
                className="w-full rounded-lg border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Coil sử dụng
              </label>
              <input
                value={coil}
                onChange={(e) => setCoil(e.target.value)}
                placeholder="VD: 20-ch Head/Neck Coil"
                className="w-full rounded-lg border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Tổng thời gian / Từ trường
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={estimatedTotalTime}
                  onChange={(e) => setEstimatedTotalTime(e.target.value)}
                  placeholder="15 phút"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-2.5 py-2 text-sm"
                />
                <input
                  value={fieldRecommendation}
                  onChange={(e) => setFieldRecommendation(e.target.value)}
                  placeholder="1.5T / 3.0T"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-2.5 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Mô tả chỉ định tóm tắt
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Tư thế bệnh nhân
              </label>
              <textarea
                rows={2}
                value={patientPosition}
                onChange={(e) => setPatientPosition(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Sequences Table Editor */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                Danh sách chuỗi xung ({sequences.length})
              </h3>
              <button
                type="button"
                onClick={addSequenceRow}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/25 border border-cyan-500/30"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm chuỗi xung
              </button>
            </div>

            <div className="space-y-2">
              {sequences.map((row, idx) => (
                <div
                  key={row.id}
                  className="grid grid-cols-12 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-[#0b1220] border border-slate-200 dark:border-[#1e2d42]"
                >
                  <select
                    value={row.plane}
                    onChange={(e) => updateRow(idx, { plane: e.target.value as PlaneType })}
                    className="col-span-4 sm:col-span-2 rounded-md border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-2 py-1.5 text-xs"
                  >
                    {PLANES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <input
                    value={row.sequenceName}
                    onChange={(e) => updateRow(idx, { sequenceName: e.target.value })}
                    placeholder="Tên chuỗi (VD: T2 FLAIR)"
                    className="col-span-8 sm:col-span-3 rounded-md border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-2 py-1.5 text-xs font-medium"
                  />
                  <input
                    value={row.trTe}
                    onChange={(e) => updateRow(idx, { trTe: e.target.value })}
                    placeholder="TR / TE / TI"
                    className="col-span-6 sm:col-span-3 rounded-md border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-2 py-1.5 text-xs font-mono-num"
                  />
                  <input
                    value={row.sliceGap}
                    onChange={(e) => updateRow(idx, { sliceGap: e.target.value })}
                    placeholder="Slice / Gap"
                    className="col-span-4 sm:col-span-2 rounded-md border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-2 py-1.5 text-xs font-mono-num"
                  />
                  <input
                    value={row.estTime}
                    onChange={(e) => updateRow(idx, { estTime: e.target.value })}
                    placeholder="2:30"
                    className="col-span-2 sm:col-span-1 rounded-md border border-slate-300 dark:border-[#243650] bg-white dark:bg-[#080d16] px-2 py-1.5 text-xs font-mono-num"
                  />
                  <div className="col-span-12 sm:col-span-1 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      disabled={sequences.length <= 1}
                      className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-md disabled:opacity-30"
                      title="Xóa chuỗi"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    value={row.purpose}
                    onChange={(e) => updateRow(idx, { purpose: e.target.value })}
                    placeholder="Mục đích chẩn đoán / Ghi chú thông số..."
                    className="col-span-12 rounded-md border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#080d16] px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-300"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-[#1e2d42]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#152033]"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-sm"
            >
              <Save className="w-4 h-4" /> Lưu quy trình
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
