import { useState } from 'react';
import { ArrowLeftRight, FlaskConical } from 'lucide-react';
import { PULSE_SEQUENCES, SIGNAL_META, TISSUE_LABELS } from '@/data/sequences';
import type { PhysicsParams } from '@/types/mri';

interface SequenceCompareProps {
  initialLeftId?: string;
  initialRightId?: string;
  onOpenInLab: (preset: Partial<PhysicsParams>, label: string) => void;
}

export function SequenceCompare({
  initialLeftId = 't2-flair',
  initialRightId = 'stir',
  onOpenInLab,
}: SequenceCompareProps) {
  const [leftId, setLeftId] = useState(initialLeftId);
  const [rightId, setRightId] = useState(initialRightId);

  const left = PULSE_SEQUENCES.find((s) => s.id === leftId) ?? PULSE_SEQUENCES[0];
  const right = PULSE_SEQUENCES.find((s) => s.id === rightId) ?? PULSE_SEQUENCES[1];

  const swap = () => {
    setLeftId(rightId);
    setRightId(leftId);
  };

  const quickPairs = [
    { label: 'T2-FLAIR vs STIR', a: 't2-flair', b: 'stir' },
    { label: 'T1W vs T2W', a: 't1-se-fse', b: 't2-fse' },
    { label: 'DWI vs SWI', a: 'dwi-adc', b: 'swi-t2star' },
    { label: 'PD-FS vs STIR', a: 'pd-fs', b: 'stir' },
    { label: '3D MPRAGE vs 3D SPACE', a: '3d-t1-mprage', b: '3d-t2-space' },
  ];

  return (
    <div className="space-y-4">
      {/* Selector Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Cặp hay so sánh:</span>
          {quickPairs.map((pair) => (
            <button
              key={pair.label}
              type="button"
              onClick={() => {
                setLeftId(pair.a);
                setRightId(pair.b);
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-[#152033] text-slate-700 dark:text-cyan-300 hover:bg-cyan-500/20 border border-slate-200 dark:border-[#243650] transition-colors"
            >
              {pair.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
          <select
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
            className="md:col-span-5 rounded-xl border border-cyan-500/40 bg-slate-50 dark:bg-[#080d16] px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-cyan-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            {PULSE_SEQUENCES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.nameVi}
              </option>
            ))}
          </select>

          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={swap}
              className="p-2 rounded-full bg-slate-100 dark:bg-[#152033] hover:bg-cyan-500/20 text-cyan-500 border border-slate-200 dark:border-[#243650]"
              title="Đổi vị trí"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          <select
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
            className="md:col-span-5 rounded-xl border border-indigo-500/40 bg-slate-50 dark:bg-[#080d16] px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {PULSE_SEQUENCES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.nameVi}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Side-by-side Parameter Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { seq: left, accent: 'border-cyan-500/40', badge: 'bg-cyan-500/15 text-cyan-400' },
          { seq: right, accent: 'border-indigo-500/40', badge: 'bg-indigo-500/15 text-indigo-400' },
        ].map(({ seq, accent, badge }, idx) => (
          <div
            key={`${seq.id}-${idx}`}
            className={`rounded-xl border ${accent} bg-white dark:bg-[#0f1724] p-4 space-y-3`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={`px-2 py-0.5 rounded text-[11px] font-mono-num font-bold ${badge}`}>
                  {seq.code}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1.5">{seq.nameVi}</h3>
                <p className="text-[11px] text-slate-500">{seq.nameEn}</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenInLab(seq.labPreset, seq.code)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 hover:bg-cyan-500/25 border border-cyan-500/30 shrink-0"
              >
                <FlaskConical className="w-3.5 h-3.5" /> Mô phỏng
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono-num">
              <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#0b1220]">
                <div className="text-[10px] text-slate-500 font-sans">TR (1.5T)</div>
                <div className="font-semibold text-slate-800 dark:text-slate-100">{seq.typicalParams.tr15T}</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#0b1220]">
                <div className="text-[10px] text-slate-500 font-sans">TE (1.5T)</div>
                <div className="font-semibold text-slate-800 dark:text-slate-100">{seq.typicalParams.te15T}</div>
              </div>
              {seq.typicalParams.ti && (
                <div className="col-span-2 p-2 rounded-lg bg-slate-50 dark:bg-[#0b1220]">
                  <div className="text-[10px] text-slate-500 font-sans">TI (Inversion Time)</div>
                  <div className="font-semibold text-cyan-600 dark:text-cyan-300">{seq.typicalParams.ti}</div>
                </div>
              )}
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <span className="font-semibold text-slate-800 dark:text-slate-100">Cơ chế: </span>
              {seq.physicsMechanism}
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-100 dark:border-[#1a2639]">
              <div>
                <div className="font-semibold text-emerald-500 mb-1">Ưu điểm chính</div>
                <ul className="list-disc pl-3.5 space-y-1 text-slate-600 dark:text-slate-300">
                  {seq.advantages.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-amber-500 mb-1">Hạn chế / Cạm bẫy</div>
                <ul className="list-disc pl-3.5 space-y-1 text-slate-600 dark:text-slate-300">
                  {seq.limitations.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tissue Signal Intensity Matrix Comparison */}
      <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-[#1e2d42] bg-slate-50/70 dark:bg-[#0b1220]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            So sánh Cường độ Tín hiệu các Mô trên phim MRI (Tissue Signal Intensity)
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#1e2d42] text-[11px] text-slate-500 uppercase">
                <th className="py-2.5 px-4">Loại mô (Tissue)</th>
                <th className="py-2.5 px-4 text-cyan-500">{left.code}</th>
                <th className="py-2.5 px-4 text-indigo-400">{right.code}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#172336]">
              {TISSUE_LABELS.map((tissue) => {
                const lSig = SIGNAL_META[left.tissueSignals[tissue.key]];
                const rSig = SIGNAL_META[right.tissueSignals[tissue.key]];
                const isDiff = left.tissueSignals[tissue.key] !== right.tissueSignals[tissue.key];
                return (
                  <tr
                    key={tissue.key}
                    className={isDiff ? 'bg-cyan-50/30 dark:bg-cyan-950/10' : undefined}
                  >
                    <td className="py-2.5 px-4">
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {tissue.labelVi}
                      </span>
                      <span className="text-[11px] text-slate-500 ml-1.5">({tissue.labelEn})</span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-slate-300/40 dark:border-slate-600/50 text-[11px] font-semibold"
                        style={{ backgroundColor: lSig.grayHex, color: lSig.textHex }}
                      >
                        {lSig.labelVi}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-slate-300/40 dark:border-slate-600/50 text-[11px] font-semibold"
                        style={{ backgroundColor: rSig.grayHex, color: rSig.textHex }}
                      >
                        {rSig.labelVi}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
