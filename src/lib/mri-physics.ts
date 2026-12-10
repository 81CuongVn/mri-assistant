import type { FieldStrength, PhysicsParams } from '@/types/mri';

export interface TissueRelaxation {
  id: 'csf' | 'fat' | 'whiteMatter' | 'grayMatter' | 'edema' | 'muscle';
  nameVi: string;
  nameEn: string;
  color: string;
  pd: number; // relative proton density (0 - 1)
  t1_15T: number; // ms
  t2_15T: number; // ms
  t1_30T: number; // ms
  t2_30T: number; // ms
}

export const TISSUE_PROFILES: TissueRelaxation[] = [
  {
    id: 'csf',
    nameVi: 'Dịch não tủy / Nước',
    nameEn: 'CSF / Fluid',
    color: '#38bdf8',
    pd: 1.0,
    t1_15T: 4000,
    t2_15T: 2000,
    t1_30T: 4500,
    t2_30T: 1900,
  },
  {
    id: 'fat',
    nameVi: 'Mô mỡ',
    nameEn: 'Fat',
    color: '#facc15',
    pd: 0.9,
    t1_15T: 260,
    t2_15T: 80,
    t1_30T: 340,
    t2_30T: 75,
  },
  {
    id: 'whiteMatter',
    nameVi: 'Chất trắng',
    nameEn: 'White Matter',
    color: '#cbd5e1',
    pd: 0.72,
    t1_15T: 650,
    t2_15T: 72,
    t1_30T: 830,
    t2_30T: 65,
  },
  {
    id: 'grayMatter',
    nameVi: 'Chất xám',
    nameEn: 'Gray Matter',
    color: '#94a3b8',
    pd: 0.82,
    t1_15T: 950,
    t2_15T: 95,
    t1_30T: 1330,
    t2_30T: 85,
  },
  {
    id: 'edema',
    nameVi: 'Phù / Tổn thương u',
    nameEn: 'Edema / Lesion',
    color: '#f43f5e',
    pd: 0.92,
    t1_15T: 1350,
    t2_15T: 190,
    t1_30T: 1700,
    t2_30T: 175,
  },
  {
    id: 'muscle',
    nameVi: 'Cơ vân',
    nameEn: 'Muscle',
    color: '#a78bfa',
    pd: 0.75,
    t1_15T: 870,
    t2_15T: 45,
    t1_30T: 1150,
    t2_30T: 40,
  },
];

export const DEFAULT_BASELINE_PARAMS: PhysicsParams = {
  fieldStrength: 1.5,
  family: 'FSE',
  tr: 4000,
  te: 100,
  ti: 2400,
  flipAngle: 20,
  fovFreq: 230,
  phaseFovPct: 85,
  matrixFreq: 256,
  matrixPhase: 204,
  sliceThickness: 5,
  sliceGapPct: 20,
  numSlices: 22,
  nex: 2,
  etl: 16,
  bandwidth: 200,
  parallelFactor: 2,
};

export interface LabPresetItem {
  id: string;
  nameVi: string;
  badge: string;
  description: string;
  params: PhysicsParams;
}

export const BUILTIN_LAB_PRESETS: LabPresetItem[] = [
  {
    id: 'preset-t1-brain',
    nameVi: 'T1W Sọ não chuẩn (1.5T)',
    badge: 'T1W FSE',
    description: 'TR ngắn 550 ms, TE ngắn 12 ms — tương phản giải phẫu, mỡ sáng, dịch tối.',
    params: {
      fieldStrength: 1.5,
      family: 'FSE',
      tr: 550,
      te: 12,
      ti: 165,
      flipAngle: 90,
      fovFreq: 230,
      phaseFovPct: 85,
      matrixFreq: 256,
      matrixPhase: 204,
      sliceThickness: 5,
      sliceGapPct: 20,
      numSlices: 22,
      nex: 2,
      etl: 3,
      bandwidth: 180,
      parallelFactor: 1,
    },
  },
  {
    id: 'preset-t2-brain',
    nameVi: 'T2W Sọ não FSE (1.5T)',
    badge: 'T2W FSE',
    description: 'TR dài 4200 ms, TE 100 ms, ETL 16 — nhạy phát hiện phù/viêm, CSF rất sáng.',
    params: { ...DEFAULT_BASELINE_PARAMS, tr: 4200, te: 100, matrixFreq: 320, matrixPhase: 256 },
  },
  {
    id: 'preset-flair-3t',
    nameVi: 'T2-FLAIR Xóa dịch (3.0T)',
    badge: 'FLAIR 3T',
    description: 'TR 9000 ms, TI 2650 ms xóa sạch CSF ở 3.0T, làm rực tổn thương phù/chất trắng.',
    params: {
      fieldStrength: 3.0,
      family: 'IR',
      tr: 9000,
      te: 115,
      ti: 2650,
      flipAngle: 90,
      fovFreq: 230,
      phaseFovPct: 85,
      matrixFreq: 288,
      matrixPhase: 224,
      sliceThickness: 4,
      sliceGapPct: 20,
      numSlices: 24,
      nex: 1,
      etl: 18,
      bandwidth: 220,
      parallelFactor: 2,
    },
  },
  {
    id: 'preset-stir-spine',
    nameVi: 'STIR Xóa mỡ Cột sống (1.5T)',
    badge: 'STIR',
    description: 'TI ngắn 165 ms đúng điểm triệt tín hiệu mỡ ở 1.5T — phát hiện phù tủy xương cực nhạy.',
    params: {
      fieldStrength: 1.5,
      family: 'IR',
      tr: 4000,
      te: 55,
      ti: 165,
      flipAngle: 90,
      fovFreq: 300,
      phaseFovPct: 100,
      matrixFreq: 256,
      matrixPhase: 204,
      sliceThickness: 4,
      sliceGapPct: 10,
      numSlices: 16,
      nex: 2,
      etl: 12,
      bandwidth: 180,
      parallelFactor: 2,
    },
  },
  {
    id: 'preset-pd-knee',
    nameVi: 'PD-FS Khớp gối phân giải cao (3.0T)',
    badge: 'PD-FS MSK',
    description: 'FOV nhỏ 160 mm, lát 3 mm, ma trận 320×256 — đánh giá sụn chêm & dây chằng.',
    params: {
      fieldStrength: 3.0,
      family: 'FSE',
      tr: 3000,
      te: 35,
      ti: 220,
      flipAngle: 90,
      fovFreq: 160,
      phaseFovPct: 100,
      matrixFreq: 320,
      matrixPhase: 256,
      sliceThickness: 3,
      sliceGapPct: 10,
      numSlices: 24,
      nex: 2,
      etl: 8,
      bandwidth: 180,
      parallelFactor: 2,
    },
  },
  {
    id: 'preset-gre-dynamic',
    nameVi: 'T1 GRE Nhanh (Nhịn thở Bụng)',
    badge: 'T1 GRE',
    description: 'TR ngắn 120 ms, TE 2.3 ms, Flip Angle 70° — chụp bụng nhịn thở tốc độ cao.',
    params: {
      fieldStrength: 1.5,
      family: 'GRE',
      tr: 120,
      te: 2.3,
      ti: 165,
      flipAngle: 70,
      fovFreq: 380,
      phaseFovPct: 75,
      matrixFreq: 256,
      matrixPhase: 180,
      sliceThickness: 5,
      sliceGapPct: 20,
      numSlices: 24,
      nex: 1,
      etl: 1,
      bandwidth: 450,
      parallelFactor: 2,
    },
  },
];

export interface TissueSignalResult {
  id: TissueRelaxation['id'];
  nameVi: string;
  nameEn: string;
  color: string;
  signal: number;       // raw 0..1
  normalizedPct: number;// 0..100 for display & grayscale
  grayHex: string;      // #000000 .. #ffffff
}

export interface PhysicsCalculationResult {
  voxelX: number;           // mm
  voxelY: number;           // mm
  voxelZ: number;           // mm
  voxelVolume: number;      // mm^3
  isIsotropic: boolean;
  fovPhase: number;         // mm
  concatenations: number;
  maxSlicesPerTr: number;
  scanTimeSeconds: number;
  rawSnr: number;
  relativeSnrPct: number;   // relative to baseline (100 = baseline)
  sarIndex: number;         // normalized index (100 ~ nominal 1.5T FSE)
  sarLevel: 'normal' | 'caution' | 'high';
  chemicalShiftPx: number;  // water-fat shift in pixels
  waterFatHz: number;
  contrastLabel: string;
  tissueSignals: TissueSignalResult[];
}

export function getTissueT1T2(tissue: TissueRelaxation, b0: FieldStrength) {
  return b0 === 3.0
    ? { t1: tissue.t1_30T, t2: tissue.t2_30T }
    : { t1: tissue.t1_15T, t2: tissue.t2_15T };
}

/**
 * Computes tissue steady-state signal intensity (0..1) using simplified Bloch equations.
 */
export function computeTissueSignal(
  tissue: TissueRelaxation,
  params: PhysicsParams
): number {
  const { t1, t2 } = getTissueT1T2(tissue, params.fieldStrength);
  const tr = Math.max(params.tr, 1);
  const te = Math.max(params.te, 0.1);
  const ti = Math.max(params.ti, 1);

  if (params.family === 'IR') {
    // Magnitude Inversion Recovery: PD * |1 - 2*exp(-TI/T1) + exp(-TR/T1)| * exp(-TE/T2)
    const longitudinal = Math.abs(1 - 2 * Math.exp(-ti / t1) + Math.exp(-tr / t1));
    const transverse = Math.exp(-te / t2);
    return Math.max(0, Math.min(1, tissue.pd * longitudinal * transverse));
  }

  if (params.family === 'GRE') {
    // Spoiled GRE (Ernst equation): PD * sin(a) * (1 - E1) / (1 - cos(a) * E1) * exp(-TE/T2*)
    const rad = (params.flipAngle * Math.PI) / 180;
    const e1 = Math.exp(-tr / t1);
    const t2Star = t2 * (params.fieldStrength === 3.0 ? 0.55 : 0.7);
    const num = Math.sin(rad) * (1 - e1);
    const den = Math.max(1e-6, 1 - Math.cos(rad) * e1);
    const val = tissue.pd * (num / den) * Math.exp(-te / t2Star);
    return Math.max(0, Math.min(1, val));
  }

  // SE or FSE: PD * (1 - exp(-TR/T1)) * exp(-TE/T2)
  const val = tissue.pd * (1 - Math.exp(-tr / t1)) * Math.exp(-te / t2);
  return Math.max(0, Math.min(1, val));
}

export function classifyContrast(params: PhysicsParams): string {
  if (params.family === 'IR') {
    const fatNull = params.fieldStrength === 3.0 ? 220 : 165;
    if (params.ti >= fatNull - 60 && params.ti <= fatNull + 80) {
      return 'STIR (Triệt tín hiệu Mỡ)';
    }
    if (params.ti >= 1800 && params.tr >= 6000) {
      return 'T2-FLAIR (Triệt tín hiệu Dịch CSF)';
    }
    return 'Inversion Recovery (T1-IR / Tùy biến)';
  }

  if (params.family === 'GRE') {
    if (params.flipAngle >= 45 && params.te <= 10 && params.tr <= 400) {
      return 'T1-Weighted GRE';
    }
    if (params.flipAngle <= 30 && params.te >= 15) {
      return 'T2*-Weighted GRE (Nhạy từ)';
    }
    if (params.flipAngle <= 25 && params.te < 15) {
      return 'PD / Rapid GRE';
    }
    return 'GRE Tương phản hỗn hợp';
  }

  // SE / FSE
  if (params.tr <= 900 && params.te <= 30) {
    return 'T1-Weighted (Giải phẫu & Ngấm thuốc)';
  }
  if (params.tr >= 2000 && params.te >= 70) {
    return 'T2-Weighted (Nhạy dịch & Bệnh lý)';
  }
  if (params.tr >= 1800 && params.te <= 45) {
    return 'Proton Density (PD — Mật độ Proton)';
  }
  return 'Tương phản hỗn hợp (Cần tối ưu TR/TE)';
}

function signalToGrayHex(norm0to100: number): string {
  const clamped = Math.max(0, Math.min(100, norm0to100));
  const v = Math.round((clamped / 100) * 245);
  const hex = v.toString(16).padStart(2, '0');
  return `#${hex}${hex}${hex}`;
}

export function computeRawSnr(params: PhysicsParams): number {
  const fovPhase = params.fovFreq * (params.phaseFovPct / 100);
  const voxelX = params.fovFreq / params.matrixFreq;
  const voxelY = fovPhase / params.matrixPhase;
  const voxelZ = params.sliceThickness;
  const voxelVolume = voxelX * voxelY * voxelZ;

  // Typical parallel imaging g-factor penalty increases non-linearly above R=2
  const r = Math.max(1, params.parallelFactor);
  const gFactor = 1 + 0.08 * Math.pow(r - 1, 2);

  // SNR ~ B0 * V_voxel * sqrt(N_phase * NEX / BW) / (g * sqrt(R))
  const acquisitionFactor = Math.sqrt(
    (params.matrixPhase * Math.max(0.5, params.nex)) / Math.max(20, params.bandwidth)
  );
  return (params.fieldStrength * voxelVolume * acquisitionFactor) / (gFactor * Math.sqrt(r));
}

export function calculateMriPhysics(
  params: PhysicsParams,
  baseline: PhysicsParams = DEFAULT_BASELINE_PARAMS
): PhysicsCalculationResult {
  const fovPhase = params.fovFreq * (params.phaseFovPct / 100);
  const voxelX = params.fovFreq / params.matrixFreq;
  const voxelY = fovPhase / params.matrixPhase;
  const voxelZ = params.sliceThickness;
  const voxelVolume = voxelX * voxelY * voxelZ;

  const minDim = Math.min(voxelX, voxelY, voxelZ);
  const maxDim = Math.max(voxelX, voxelY, voxelZ);
  const isIsotropic = maxDim / Math.max(minDim, 1e-4) <= 1.25;

  // Estimate time slot required per slice inside 1 TR (ms)
  const effectiveEtl = params.family === 'FSE' || params.family === 'IR' ? Math.max(1, params.etl) : 1;
  const echoSpacing = params.family === 'GRE' ? Math.max(4, params.te + 4) : Math.max(7, Math.min(16, 1200 / Math.max(80, params.bandwidth) + 5));
  const sliceWindowMs =
    params.family === 'IR'
      ? Math.max(params.te + effectiveEtl * echoSpacing * 0.6 + 20, 120)
      : params.family === 'FSE'
        ? Math.max(params.te + effectiveEtl * echoSpacing * 0.65 + 15, 45)
        : params.family === 'SE'
          ? Math.max(params.te + 25, 35)
          : Math.max(params.te + 6, 8);

  const availableTrForSlices =
    params.family === 'IR' ? Math.max(sliceWindowMs, params.tr - Math.min(params.ti, params.tr * 0.45)) : params.tr;

  const maxSlicesPerTr = Math.max(1, Math.floor(availableTrForSlices / sliceWindowMs));
  const concatenations = Math.max(1, Math.ceil(params.numSlices / maxSlicesPerTr));

  // Scan Time (seconds)
  const trSec = params.tr / 1000;
  const scanTimeSeconds =
    ((trSec * params.matrixPhase * params.nex) / (effectiveEtl * Math.max(1, params.parallelFactor))) *
    concatenations;

  // Relative SNR
  const rawSnr = computeRawSnr(params);
  const baselineRawSnr = computeRawSnr(baseline);
  const relativeSnrPct = (rawSnr / Math.max(1e-9, baselineRawSnr)) * 100;

  // Relative SAR Index: scales with B0^2, RF pulse count (1 + 4*ETL for 180° refocusing pulses), flipAngle^2, slices/TR
  const b0Factor = Math.pow(params.fieldStrength / 1.5, 2); // 1.0 at 1.5T, 4.0 at 3.0T
  const rfEnergyPerSlice =
    params.family === 'GRE'
      ? Math.pow(params.flipAngle / 90, 2)
      : params.family === 'IR'
        ? 4 + 1 + 4 * effectiveEtl // 180° IR + 90° + ETL×180°
        : params.family === 'FSE'
          ? 1 + 4 * effectiveEtl
          : 5; // SE: 90° + 180°

  const slicesPerSec = Math.min(params.numSlices, maxSlicesPerTr) / Math.max(0.01, trSec);
  // Normalize so standard 1.5T T2 FSE (ETL 16, TR 4s, 22 slices) is ~38 (normal) and 3T high-ETL short-TR hits >100
  const sarIndex = Math.round((b0Factor * rfEnergyPerSlice * slicesPerSec) / 9.2);
  const sarLevel: PhysicsCalculationResult['sarLevel'] =
    sarIndex >= 95 ? 'high' : sarIndex >= 60 ? 'caution' : 'normal';

  // Chemical Shift (Water-Fat 3.5 ppm)
  // gamma/(2pi) = 42.577 MHz/T -> 1.5T = 63.86 MHz * 3.5e-6 = 223.5 Hz; 3.0T = 447.1 Hz
  const waterFatHz = params.fieldStrength === 3.0 ? 447.1 : 223.5;
  const chemicalShiftPx = waterFatHz / Math.max(20, params.bandwidth);

  // Tissue Signals
  const rawSignals = TISSUE_PROFILES.map((t) => ({
    tissue: t,
    signal: computeTissueSignal(t, params),
  }));
  const maxSig = Math.max(...rawSignals.map((r) => r.signal), 0.15);

  const tissueSignals: TissueSignalResult[] = rawSignals.map(({ tissue, signal }) => {
    const normalizedPct = Math.round((signal / maxSig) * 100);
    return {
      id: tissue.id,
      nameVi: tissue.nameVi,
      nameEn: tissue.nameEn,
      color: tissue.color,
      signal,
      normalizedPct,
      grayHex: signalToGrayHex(normalizedPct),
    };
  });

  return {
    voxelX,
    voxelY,
    voxelZ,
    voxelVolume,
    isIsotropic,
    fovPhase,
    concatenations,
    maxSlicesPerTr,
    scanTimeSeconds,
    rawSnr,
    relativeSnrPct,
    sarIndex,
    sarLevel,
    chemicalShiftPx,
    waterFatHz,
    contrastLabel: classifyContrast(params),
    tissueSignals,
  };
}

export interface RelaxationCurvePoint {
  timeMs: number;
  csf: number;
  fat: number;
  whiteMatter: number;
  grayMatter: number;
  edema: number;
}

export function generateT1RecoveryCurve(b0: FieldStrength, isIr: boolean): RelaxationCurvePoint[] {
  const points: RelaxationCurvePoint[] = [];
  const maxTime = isIr ? 5000 : 4000;
  const step = 100;
  for (let t = 0; t <= maxTime; t += step) {
    const row: Record<string, number> = { timeMs: t };
    for (const tissue of TISSUE_PROFILES) {
      if (tissue.id === 'muscle') continue;
      const { t1 } = getTissueT1T2(tissue, b0);
      const val = isIr
        ? Math.abs(1 - 2 * Math.exp(-t / t1)) * 100
        : (1 - Math.exp(-t / t1)) * 100;
      row[tissue.id] = Math.round(val);
    }
    points.push(row as unknown as RelaxationCurvePoint);
  }
  return points;
}

export function generateT2DecayCurve(b0: FieldStrength): RelaxationCurvePoint[] {
  const points: RelaxationCurvePoint[] = [];
  for (let t = 0; t <= 250; t += 5) {
    const row: Record<string, number> = { timeMs: t };
    for (const tissue of TISSUE_PROFILES) {
      if (tissue.id === 'muscle') continue;
      const { t2 } = getTissueT1T2(tissue, b0);
      row[tissue.id] = Math.round(Math.exp(-t / t2) * 100);
    }
    points.push(row as unknown as RelaxationCurvePoint);
  }
  return points;
}

export interface QuickSolverGuide {
  id: string;
  goalVi: string;
  icon: 'clock' | 'sparkles' | 'grid' | 'flame' | 'shift';
  actions: {
    param: string;
    change: string;
    effect: string;
    tradeoff: string;
  }[];
}

export const QUICK_SOLVER_GUIDES: QuickSolverGuide[] = [
  {
    id: 'reduce-time',
    goalVi: 'Giảm thời gian chụp (Bệnh nhân khó nằm lâu)',
    icon: 'clock',
    actions: [
      { param: 'Parallel Imaging (R)', change: 'Tăng từ 1× → 2×', effect: 'Giảm ~50% thời gian quét', tradeoff: 'Giảm SNR (~30–35%)' },
      { param: 'ETL / Turbo Factor', change: 'Tăng (VD: 12 → 18–24)', effect: 'Giảm mạnh thời gian FSE', tradeoff: 'Tăng SAR & hơi mờ ảnh (T2 blur)' },
      { param: 'Phase FOV %', change: 'Giảm theo hình dáng cơ thể (75–85%)', effect: 'Giảm số bước mã hóa pha & thời gian', tradeoff: 'Coi chừng gập hình (Aliasing) nếu nhỏ quá' },
      { param: 'NEX / NSA', change: 'Giảm 2 → 1 (nếu ở 3.0T)', effect: 'Giảm 50% thời gian quét', tradeoff: 'Giảm SNR 29% & giảm khả năng trung bình cử động' },
    ],
  },
  {
    id: 'boost-snr',
    goalVi: 'Tăng SNR (Ảnh nhiễu hạt / Lát quá mỏng)',
    icon: 'sparkles',
    actions: [
      { param: 'Slice Thickness', change: 'Tăng nhẹ (VD: 3 mm → 4 mm)', effect: 'Tăng SNR tuyến tính (+33%) KHÔNG tốn thêm thời gian', tradeoff: 'Giảm nhẹ độ phân giải trục Z (hiệu ứng thể tích bán phần)' },
      { param: 'Receiver Bandwidth', change: 'Giảm Bandwidth (VD: 300 → 150 Hz/px)', effect: 'Tăng SNR ~41% (SNR ∝ 1/√BW)', tradeoff: 'Tăng Chemical Shift & tăng TE tối thiểu' },
      { param: 'NEX / NSA', change: 'Tăng 1 → 2', effect: 'Tăng SNR 41% (√2) & giảm nhiễu cử động', tradeoff: 'Thời gian chụp tăng GẤP ĐÔI' },
      { param: 'FOV', change: 'Tăng nhẹ FOV', effect: 'Tăng thể tích voxel → tăng SNR rất mạnh (bình phương)', tradeoff: 'Giảm độ phân giải không gian' },
    ],
  },
  {
    id: 'boost-res',
    goalVi: 'Tăng độ phân giải chi tiết (Khớp / Tuyến yên / Hồi hải mã)',
    icon: 'grid',
    actions: [
      { param: 'FOV', change: 'Thu nhỏ vừa khít vùng quan tâm', effect: 'Giảm kích thước pixel không tăng thời gian', tradeoff: 'Giảm mạnh SNR & dễ gập hình ngoài FOV' },
      { param: 'Matrix (Freq × Phase)', change: 'Tăng Matrix Freq trước (VD: 256 → 384)', effect: 'Tăng độ nét KHÔNG tăng thời gian chụp!', tradeoff: 'Giảm SNR (cân bằng bằng 3.0T hoặc tăng nhẹ NEX)' },
      { param: 'Slice Thickness', change: 'Giảm xuống 2–3 mm (hoặc 3D ≤ 1 mm)', effect: 'Bắt tổn thương nhỏ (Microadenoma, sụn khớp)', tradeoff: 'Giảm SNR tuyến tính & cần nhiều lát hơn' },
    ],
  },
  {
    id: 'reduce-sar',
    goalVi: 'Giảm cảnh báo SAR (Đặc biệt trên máy 3.0T / Thai phụ)',
    icon: 'flame',
    actions: [
      { param: 'Flip Angle (Tái hội tụ)', change: 'Giảm góc 180° → 130°–150° (Hyperecho)', effect: 'Giảm mạnh công suất RF (SAR ∝ α²)', tradeoff: 'Giảm rất ít SNR, gần như không đổi tương phản' },
      { param: 'TR / Concatenations', change: 'Tăng TR hoặc chia thành 2 Concatenations', effect: 'Giãn mật độ xung RF trên giây → hạ SAR tức thì', tradeoff: 'Tăng thời gian chụp' },
      { param: 'ETL / Turbo Factor', change: 'Giảm nhẹ ETL hoặc giảm số lát cắt', effect: 'Giảm số xung 180° trong mỗi TR', tradeoff: 'Tăng nhẹ thời gian chụp' },
      { param: 'Xóa mỡ', change: 'Chuyển từ SPAIR/IR sang Dixon (hoặc giảm Sat band)', effect: 'Loại bỏ các xung RF bão hòa công suất lớn', tradeoff: 'Cần chọn đúng chuỗi Dixon hỗ trợ' },
    ],
  },
  {
    id: 'reduce-chem-shift',
    goalVi: 'Giảm nhiễu Chemical Shift / Kim loại (Bờ đen–trắng quanh mỡ–nước)',
    icon: 'shift',
    actions: [
      { param: 'Receiver Bandwidth', change: 'Tăng Bandwidth (VD: 150 → 400–500 Hz/px)', effect: 'Thu hẹp dịch chuyển pixel (Shift = Δf / BW)', tradeoff: 'Giảm SNR (có thể bù bằng tăng NEX)' },
      { param: 'Xóa mỡ', change: 'Bật Fat-Sat / STIR / Dixon', effect: 'Triệt tín hiệu mỡ → loại bỏ hoàn toàn Chemical Shift loại 1', tradeoff: 'Không áp dụng nếu cần xem T1 không xóa mỡ' },
      { param: 'Cường độ từ trường', change: 'Ưu tiên 1.5T nếu có nẹp vít/khớp nhân tạo', effect: 'Giảm 50% độ lệch tần số nước–mỡ & nhiễu từ cảm', tradeoff: 'SNR nền thấp hơn 3.0T' },
    ],
  },
];
