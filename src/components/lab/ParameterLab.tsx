import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  Clock,
  Activity,
  Box,
  Flame,
  Sliders,
  Save,
  RotateCcw,
  BookmarkCheck,
  Sparkles,
  Grid3X3,
  ArrowLeftRight,
  Info,
  Target,
} from 'lucide-react';
import type { FieldStrength, PhysicsParams, SavedLabPreset, SequenceFamily } from '@/types/mri';
import {
  BUILTIN_LAB_PRESETS,
  DEFAULT_BASELINE_PARAMS,
  QUICK_SOLVER_GUIDES,
  calculateMriPhysics,
  generateT1RecoveryCurve,
  generateT2DecayCurve,
} from '@/lib/mri-physics';
import { SimulatedMriPhantom } from './SimulatedMriPhantom';
import { cn, formatScanTime } from '@/lib/utils';

interface ParameterLabProps {
  params: PhysicsParams;
  activeLabel: string | null;
  savedPresets: SavedLabPreset[];
  onChangeParams: (next: PhysicsParams) => void;
  onSavePreset: (name: string, params: PhysicsParams) => void;
}

interface SliderRowProps {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  hint?: string;
  onChange: (v: number) => void;
}

function SliderRow({ label, unit, value, min, max, step, hint, onChange }: SliderRowProps) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700 dark:text-slate-200">{label}</span>
        <span className="font-mono-num font-bold text-cyan-600 dark:text-cyan-300">
          {value} <span className="text-[10px] font-normal text-slate-500">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mri-slider"
      />
      {hint && <div className="text-[10px] text-slate-500 dark:text-slate-400">{hint}</div>}
    </div>
  );
}

const SOLVER_ICONS = {
  clock: Clock,
  sparkles: Sparkles,
  grid: Grid3X3,
  flame: Flame,
  shift: ArrowLeftRight,
};

export function ParameterLab({
  params,
  activeLabel,
  savedPresets,
  onChangeParams,
  onSavePreset,
}: ParameterLabProps) {
  const [baseline, setBaseline] = useState<PhysicsParams>(DEFAULT_BASELINE_PARAMS);
  const [chartTab, setChartTab] = useState<'t1' | 't2'>('t1');
  const [activeSolverId, setActiveSolverId] = useState<string>(QUICK_SOLVER_GUIDES[0].id);
  const [presetNameInput, setPresetNameInput] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const result = useMemo(() => calculateMriPhysics(params, baseline), [params, baseline]);
  const baselineResult = useMemo(() => calculateMriPhysics(baseline, baseline), [baseline]);

  const timeDeltaPct = Math.round(
    ((result.scanTimeSeconds - baselineResult.scanTimeSeconds) /
      Math.max(1, baselineResult.scanTimeSeconds)) *
      100
  );

  const t1Data = useMemo(
    () => generateT1RecoveryCurve(params.fieldStrength, params.family === 'IR'),
    [params.fieldStrength, params.family]
  );
  const t2Data = useMemo(
    () => generateT2DecayCurve(params.fieldStrength),
    [params.fieldStrength]
  );

  const update = <K extends keyof PhysicsParams>(key: K, value: PhysicsParams[K]) => {
    onChangeParams({ ...params, [key]: value });
  };

  const applyPreset = (p: PhysicsParams) => {
    onChangeParams({ ...p });
    setBaseline({ ...p });
  };

  const handleSaveCurrent = () => {
    if (!presetNameInput.trim()) return;
    onSavePreset(presetNameInput.trim(), params);
    setPresetNameInput('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const activeSolver =
    QUICK_SOLVER_GUIDES.find((g) => g.id === activeSolverId) ?? QUICK_SOLVER_GUIDES[0];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Phòng Lab Thông số & Vật lý MRI (Parameter Lab)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Thử nghiệm tác động tức thời của TR, TE, TI, FOV, Matrix, NEX, Bandwidth, ETL & 1.5T/3.0T lên SNR, Voxel, Thời gian chụp và SAR.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeLabel && (
            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
              Đang nạp: {activeLabel}
            </span>
          )}
          <button
            type="button"
            onClick={() => setBaseline({ ...params })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#0f1724] border border-slate-200 dark:border-[#1e2d42] text-slate-700 dark:text-slate-200 hover:border-cyan-500/50"
            title="Đặt bộ thông số hiện tại làm mốc 100% để so sánh thay đổi"
          >
            <Target className="w-3.5 h-3.5 text-cyan-500" /> Đặt làm mốc 100%
          </button>
          <button
            type="button"
            onClick={() => applyPreset(DEFAULT_BASELINE_PARAMS)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#0f1724] border border-slate-200 dark:border-[#1e2d42] text-slate-600 dark:text-slate-300 hover:border-slate-400"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Mặc định
          </button>
        </div>
      </div>

      {/* Quick Preset Strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500">Mẫu nhanh:</span>
        {BUILTIN_LAB_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset.params)}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-[#0f1724] border border-slate-200 dark:border-[#1e2d42] text-slate-700 dark:text-slate-200 hover:border-cyan-500 hover:text-cyan-500 transition-colors"
            title={preset.description}
          >
            {preset.nameVi}
          </button>
        ))}
        {savedPresets.map((sp) => (
          <button
            key={sp.id}
            type="button"
            onClick={() => applyPreset(sp.params)}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-500/10 border border-purple-500/30 text-purple-600 dark:text-purple-300 hover:bg-purple-500/20"
          >
            ★ {sp.name}
          </button>
        ))}
      </div>

      {/* Real-time Telemetry HUD Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Scan Time */}
        <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-3.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-cyan-500" /> Thời gian quét
            </span>
            <span
              className={cn(
                'font-mono-num px-1.5 py-0.5 rounded text-[10px]',
                timeDeltaPct > 5
                  ? 'bg-rose-500/15 text-rose-500'
                  : timeDeltaPct < -5
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : 'bg-slate-100 dark:bg-[#152033] text-slate-500'
              )}
            >
              {timeDeltaPct > 0 ? `+${timeDeltaPct}%` : `${timeDeltaPct}%`}
            </span>
          </div>
          <div className="text-2xl font-mono-num font-bold text-slate-900 dark:text-white mt-1.5">
            {formatScanTime(result.scanTimeSeconds)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center justify-between">
            <span>{result.concatenations > 1 ? `×${result.concatenations} Concat` : '1 Concat'}</span>
            <span>Tối đa {result.maxSlicesPerTr} lát/TR</span>
          </div>
        </div>

        {/* Relative SNR */}
        <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-3.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-emerald-500" /> SNR Tương đối
            </span>
            <span
              className={cn(
                'text-[10px] font-semibold',
                result.relativeSnrPct >= 85
                  ? 'text-emerald-500'
                  : result.relativeSnrPct >= 55
                    ? 'text-amber-500'
                    : 'text-rose-500'
              )}
            >
              {result.relativeSnrPct >= 85 ? 'Tốt' : result.relativeSnrPct >= 55 ? 'Trung bình' : 'Nhiễu hạt!'}
            </span>
          </div>
          <div className="text-2xl font-mono-num font-bold text-slate-900 dark:text-white mt-1.5">
            {Math.round(result.relativeSnrPct)}%
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-[#1a273d] mt-2 overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all',
                result.relativeSnrPct >= 85
                  ? 'bg-emerald-500'
                  : result.relativeSnrPct >= 55
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
              )}
              style={{ width: `${Math.min(100, result.relativeSnrPct / 2)}%` }}
            />
          </div>
        </div>

        {/* Voxel Size */}
        <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-3.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Box className="w-3.5 h-3.5 text-indigo-500" /> Kích thước Voxel
            </span>
            {result.isIsotropic && (
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-indigo-500/15 text-indigo-400">
                Đẳng hướng
              </span>
            )}
          </div>
          <div className="text-sm xl:text-[15px] font-mono-num font-bold text-slate-900 dark:text-white mt-2 whitespace-nowrap">
            {result.voxelX.toFixed(2)} × {result.voxelY.toFixed(2)} × {result.voxelZ.toFixed(1)}
            <span className="text-[11px] font-normal text-slate-500"> mm</span>
          </div>
          <div className="text-[11px] font-mono-num text-slate-500 mt-1">
            Thể tích: {result.voxelVolume.toFixed(2)} mm³
          </div>
        </div>

        {/* Relative SAR */}
        <div
          className={cn(
            'rounded-xl border p-3.5',
            result.sarLevel === 'high'
              ? 'border-rose-500/60 bg-rose-500/10'
              : result.sarLevel === 'caution'
                ? 'border-amber-500/50 bg-amber-500/5 dark:bg-[#0f1724]'
                : 'border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724]'
          )}
        >
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Flame
                className={cn(
                  'w-3.5 h-3.5',
                  result.sarLevel === 'high'
                    ? 'text-rose-500'
                    : result.sarLevel === 'caution'
                      ? 'text-amber-500'
                      : 'text-emerald-500'
                )}
              />
              Mức nhiệt SAR
            </span>
            <span
              className={cn(
                'text-[10px] font-bold uppercase',
                result.sarLevel === 'high'
                  ? 'text-rose-500'
                  : result.sarLevel === 'caution'
                    ? 'text-amber-500'
                    : 'text-emerald-500'
              )}
            >
              {result.sarLevel === 'high' ? 'Cảnh báo cao' : result.sarLevel === 'caution' ? 'Mức 1' : 'An toàn'}
            </span>
          </div>
          <div className="text-2xl font-mono-num font-bold text-slate-900 dark:text-white mt-1.5">
            {result.sarIndex} <span className="text-xs font-normal text-slate-500">idx</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {result.sarLevel === 'high'
              ? 'Giảm ETL, giảm góc 180° hoặc tăng TR'
              : `${params.fieldStrength.toFixed(1)}T (${params.fieldStrength === 3 ? 'SAR ×4' : 'SAR chuẩn'})`}
          </div>
        </div>

        {/* Chemical Shift */}
        <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-3.5 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>Chemical Shift</span>
            <span className="font-mono-num text-[10px] text-slate-400">
              Δf {Math.round(result.waterFatHz)} Hz
            </span>
          </div>
          <div className="text-2xl font-mono-num font-bold text-slate-900 dark:text-white mt-1.5">
            {result.chemicalShiftPx.toFixed(2)}{' '}
            <span className="text-xs font-normal text-slate-500">px</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {result.chemicalShiftPx > 2.0
              ? 'Dịch mỡ–nước rộng → tăng Bandwidth'
              : 'Dịch chuyển mỡ–nước gọn (< 2 px)'}
          </div>
        </div>
      </div>

      {/* Main Split: Sliders + Visual Simulators */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Console Controls */}
        <div className="xl:col-span-6 space-y-4">
          {/* Group 1: Field Strength & Contrast */}
          <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1a2639]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                <Sliders className="w-3.5 h-3.5" /> 1. Từ trường & Tương phản (Contrast)
              </div>

              {/* 1.5T / 3.0T Switch */}
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#0b1220] p-1 border border-slate-200 dark:border-[#1e2d42]">
                {([1.5, 3.0] as FieldStrength[]).map((b0) => (
                  <button
                    key={b0}
                    type="button"
                    onClick={() => update('fieldStrength', b0)}
                    className={cn(
                      'px-2.5 py-1 rounded-md text-xs font-mono-num font-bold transition-all',
                      params.fieldStrength === b0
                        ? 'bg-cyan-500 text-slate-950'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                    )}
                  >
                    {b0.toFixed(1)}T
                  </button>
                ))}
              </div>
            </div>

            {/* Sequence Family */}
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'SE', label: 'SE' },
                  { id: 'FSE', label: 'FSE / TSE' },
                  { id: 'IR', label: 'IR (FLAIR/STIR)' },
                  { id: 'GRE', label: 'GRE' },
                ] as { id: SequenceFamily; label: string }[]
              ).map((fam) => (
                <button
                  key={fam.id}
                  type="button"
                  onClick={() => update('family', fam.id)}
                  className={cn(
                    'py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-all',
                    params.family === fam.id
                      ? 'bg-cyan-500/15 border-cyan-400 text-cyan-700 dark:text-cyan-200'
                      : 'bg-slate-50 dark:bg-[#0b1220] border-slate-200 dark:border-[#1e2d42] text-slate-600 dark:text-slate-300'
                  )}
                >
                  {fam.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SliderRow
                label="TR (Repetition Time)"
                unit="ms"
                value={params.tr}
                min={params.family === 'GRE' ? 5 : 250}
                max={params.family === 'GRE' ? 600 : 10000}
                step={params.family === 'GRE' ? 5 : 50}
                hint="Kiểm soát tương phản T1 & số lát/TR"
                onChange={(v) => update('tr', v)}
              />
              <SliderRow
                label="TE (Echo Time)"
                unit="ms"
                value={params.te}
                min={params.family === 'GRE' ? 1 : 8}
                max={params.family === 'GRE' ? 60 : 250}
                step={params.family === 'GRE' ? 0.5 : 2}
                hint="Kiểm soát tương phản T2 / T2*"
                onChange={(v) => update('te', v)}
              />
              {params.family === 'IR' && (
                <SliderRow
                  label="TI (Inversion Time)"
                  unit="ms"
                  value={params.ti}
                  min={80}
                  max={3200}
                  step={10}
                  hint={`Triệt mỡ ≈ ${params.fieldStrength === 3 ? '220' : '165'} ms | Triệt CSF ≈ ${params.fieldStrength === 3 ? '2650' : '2400'} ms`}
                  onChange={(v) => update('ti', v)}
                />
              )}
              {params.family === 'GRE' && (
                <SliderRow
                  label="Flip Angle (α)"
                  unit="°"
                  value={params.flipAngle}
                  min={5}
                  max={90}
                  step={1}
                  hint="Góc lớn (45–75°) → T1W | Góc nhỏ (10–25°) → T2*/PD"
                  onChange={(v) => update('flipAngle', v)}
                />
              )}
            </div>
          </div>

          {/* Group 2: Geometry & Resolution */}
          <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-400 pb-2 border-b border-slate-100 dark:border-[#1a2639]">
              2. Hình học & Độ phân giải (Geometry)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SliderRow
                label="FOV Frequency"
                unit="mm"
                value={params.fovFreq}
                min={120}
                max={450}
                step={10}
                hint={`Phase FOV thực: ${Math.round(result.fovPhase)} mm`}
                onChange={(v) => update('fovFreq', v)}
              />
              <SliderRow
                label="Phase FOV"
                unit="%"
                value={params.phaseFovPct}
                min={60}
                max={100}
                step={5}
                hint="Giảm thời gian quét (chú ý gập hình Aliasing)"
                onChange={(v) => update('phaseFovPct', v)}
              />
              <SliderRow
                label="Matrix Frequency"
                unit="px"
                value={params.matrixFreq}
                min={128}
                max={512}
                step={32}
                hint="Tăng độ nét KHÔNG tăng thời gian quét"
                onChange={(v) => update('matrixFreq', v)}
              />
              <SliderRow
                label="Matrix Phase"
                unit="px"
                value={params.matrixPhase}
                min={128}
                max={512}
                step={16}
                hint="Tăng tuyến tính thời gian quét"
                onChange={(v) => update('matrixPhase', v)}
              />
              <SliderRow
                label="Slice Thickness"
                unit="mm"
                value={params.sliceThickness}
                min={0.6}
                max={8}
                step={0.2}
                hint="Tác động tuyến tính mạnh lên SNR"
                onChange={(v) => update('sliceThickness', v)}
              />
              <SliderRow
                label="Số lát cắt (Slices)"
                unit="lát"
                value={params.numSlices}
                min={8}
                max={120}
                step={2}
                hint="Vượt mức lát/TR sẽ tự tăng Concatenations"
                onChange={(v) => update('numSlices', v)}
              />
            </div>
          </div>

          {/* Group 3: Acquisition Speed & Bandwidth */}
          <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 pb-2 border-b border-slate-100 dark:border-[#1a2639]">
              3. Tốc độ, Băng thông & Tăng tốc (Acquisition)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SliderRow
                label="NEX / NSA (Averages)"
                unit="×"
                value={params.nex}
                min={0.5}
                max={6}
                step={0.5}
                hint="SNR ∝ √NEX | Thời gian ∝ NEX"
                onChange={(v) => update('nex', v)}
              />
              {(params.family === 'FSE' || params.family === 'IR') && (
                <SliderRow
                  label="ETL / Turbo Factor"
                  unit="echoes"
                  value={params.etl}
                  min={2}
                  max={64}
                  step={1}
                  hint="Giảm nhanh thời gian nhưng tăng SAR & T2 blur"
                  onChange={(v) => update('etl', v)}
                />
              )}
              <SliderRow
                label="Receiver Bandwidth"
                unit="Hz/px"
                value={params.bandwidth}
                min={80}
                max={800}
                step={10}
                hint="BW thấp → SNR cao nhưng tăng Chemical Shift"
                onChange={(v) => update('bandwidth', v)}
              />
              <SliderRow
                label="Parallel Imaging (R)"
                unit="×"
                value={params.parallelFactor}
                min={1}
                max={4}
                step={0.5}
                hint="GRAPPA / ASSET / SENSE (giảm TG, chịu g-factor)"
                onChange={(v) => update('parallelFactor', v)}
              />
            </div>

            {/* Save Custom Preset Inline */}
            <div className="pt-3 border-t border-slate-100 dark:border-[#1a2639] flex flex-wrap items-center gap-2">
              <input
                value={presetNameInput}
                onChange={(e) => setPresetNameInput(e.target.value)}
                placeholder="Đặt tên để lưu bộ thông số này (VD: T2 Não 3T giảm SAR)..."
                className="flex-1 min-w-[200px] rounded-lg border border-slate-200 dark:border-[#243650] bg-slate-50 dark:bg-[#080d16] px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <button
                type="button"
                onClick={handleSaveCurrent}
                disabled={!presetNameInput.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950"
              >
                {justSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                {justSaved ? 'Đã lưu!' : 'Lưu Preset'}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Simulated Phantom + Relaxation Curves */}
        <div className="xl:col-span-6 space-y-4">
          <SimulatedMriPhantom params={params} result={result} />

          {/* Relaxation Curve Chart */}
          <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Đường cong Thư giãn Vật lý ({params.fieldStrength.toFixed(1)}T)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Vạch nét đứt biểu thị vị trí {chartTab === 't1' ? (params.family === 'IR' ? 'TI & TR' : 'TR') : 'TE'} bạn đang chọn
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-[#0b1220] p-1">
                <button
                  type="button"
                  onClick={() => setChartTab('t1')}
                  className={cn(
                    'px-2.5 py-1 rounded-md text-xs font-semibold',
                    chartTab === 't1'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-600 dark:text-slate-300'
                  )}
                >
                  Hồi phục T1 {params.family === 'IR' ? '(IR |Mz|)' : '(Mz)'}
                </button>
                <button
                  type="button"
                  onClick={() => setChartTab('t2')}
                  className={cn(
                    'px-2.5 py-1 rounded-md text-xs font-semibold',
                    chartTab === 't2'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-600 dark:text-slate-300'
                  )}
                >
                  Suy giảm T2 (Mxy)
                </button>
              </div>
            </div>

            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartTab === 't1' ? t1Data : t2Data}
                  margin={{ top: 22, right: 16, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2d42" opacity={0.45} />
                  <XAxis
                    dataKey="timeMs"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickFormatter={(v) => `${v}ms`}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1220',
                      borderColor: '#1e2d42',
                      borderRadius: '0.5rem',
                      fontSize: '11px',
                    }}
                    labelFormatter={(l) => `Thời gian: ${l} ms`}
                  />
                  <Line type="monotone" dataKey="fat" name="Mỡ (Fat)" stroke="#facc15" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="whiteMatter" name="Chất trắng" stroke="#e2e8f0" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="grayMatter" name="Chất xám" stroke="#94a3b8" strokeWidth={1.8} dot={false} />
                  <Line type="monotone" dataKey="edema" name="Phù / U" stroke="#f43f5e" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="csf" name="Dịch CSF" stroke="#38bdf8" strokeWidth={2} dot={false} />

                  {chartTab === 't1' && params.family === 'IR' && params.ti <= 5000 && (
                    <ReferenceLine
                      x={Math.round(params.ti / 100) * 100}
                      stroke="#22d3ee"
                      strokeDasharray="4 4"
                      label={{ value: `TI ${params.ti}`, fill: '#22d3ee', fontSize: 10, position: 'top' }}
                    />
                  )}
                  {chartTab === 't1' && params.tr <= (params.family === 'IR' ? 5000 : 4000) && (
                    <ReferenceLine
                      x={Math.round(params.tr / 100) * 100}
                      stroke="#a78bfa"
                      strokeDasharray="4 4"
                      label={{ value: `TR ${params.tr}`, fill: '#a78bfa', fontSize: 10, position: 'insideTopRight' }}
                    />
                  )}
                  {chartTab === 't2' && params.te <= 250 && (
                    <ReferenceLine
                      x={Math.round(params.te / 5) * 5}
                      stroke="#22d3ee"
                      strokeDasharray="4 4"
                      label={{ value: `TE ${params.te}`, fill: '#22d3ee', fontSize: 10, position: 'top' }}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-0.5 bg-yellow-400" /> Mỡ</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-0.5 bg-slate-200" /> Chất trắng</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-0.5 bg-slate-400" /> Chất xám</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-0.5 bg-rose-500" /> Phù/U</span>
              <span className="inline-flex items-center gap-1"><span className="w-2.5 h-0.5 bg-sky-400" /> CSF/Nước</span>
            </div>
          </div>

          <div className="rounded-lg bg-slate-100 dark:bg-[#0b1220] border border-slate-200 dark:border-[#1e2d42] px-3 py-2 flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
            <Info className="w-3.5 h-3.5 text-cyan-500 shrink-0 mt-0.5" />
            <span>
              Mô phỏng dựa trên phương trình Bloch trạng thái dừng chuẩn giúp KTV nắm bản chất đánh đổi thông số. Thông số thời gian & SAR thực tế trên máy còn phụ thuộc bộ khuếch đại gradient, coil và phần mềm từng hãng.
            </span>
          </div>
        </div>
      </div>

      {/* Clinical Trade-off Quick Solver */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] p-4 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Trợ lý Xử lý Đánh đổi Thông số Nhanh ("Tôi đang muốn...")
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn tình huống lâm sàng tại bàn điều khiển để xem cần chỉnh thông số nào và đánh đổi kèm theo.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_SOLVER_GUIDES.map((g) => {
            const Icon = SOLVER_ICONS[g.icon];
            const active = g.id === activeSolver.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveSolverId(g.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all',
                  active
                    ? 'bg-cyan-500 text-slate-950 border-cyan-500'
                    : 'bg-slate-50 dark:bg-[#0b1220] border-slate-200 dark:border-[#1e2d42] text-slate-700 dark:text-slate-300 hover:border-cyan-500/50'
                )}
              >
                <Icon className="w-3.5 h-3.5" /> {g.goalVi}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {activeSolver.actions.map((act, i) => (
            <div
              key={i}
              className="rounded-xl bg-slate-50 dark:bg-[#0b1220] border border-slate-200/80 dark:border-[#1a2639] p-3 space-y-1.5 text-xs"
            >
              <div className="font-mono-num font-bold text-cyan-600 dark:text-cyan-400">
                {act.param}
              </div>
              <div className="font-semibold text-slate-900 dark:text-slate-100">{act.change}</div>
              <div className="text-emerald-600 dark:text-emerald-400 text-[11px]">✓ {act.effect}</div>
              <div className="text-amber-600 dark:text-amber-400 text-[11px]">⚠ Đánh đổi: {act.tradeoff}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
