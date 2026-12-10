export type AnatomicalRegion =
  | 'brain'
  | 'spine'
  | 'msk'
  | 'abdomen'
  | 'pelvis'
  | 'vascular';

export type PlaneType = 'Axial' | 'Sagittal' | 'Coronal' | 'Oblique' | '3D';

export type SequenceCategory =
  | 'spin-echo'
  | 'inversion-recovery'
  | 'gradient-echo'
  | 'diffusion-susceptibility'
  | 'angiography-dynamic'
  | 'fat-suppression';

export type SignalIntensityLevel =
  | 'void'       // Đen hoàn toàn (Signal void)
  | 'very-low'   // Rất tối (Markedly hypointense)
  | 'low'        // Tối (Hypointense)
  | 'iso'        // Trung gian (Isointense)
  | 'high'       // Sáng (Hyperintense)
  | 'very-high'; // Rất sáng (Markedly hyperintense)

export type FieldStrength = 1.5 | 3.0;

export type SequenceFamily = 'SE' | 'FSE' | 'GRE' | 'IR';

export interface PhysicsParams {
  fieldStrength: FieldStrength;
  family: SequenceFamily;
  tr: number;            // ms
  te: number;            // ms
  ti: number;            // ms (used when family === 'IR')
  flipAngle: number;     // degrees (used when family === 'GRE')
  fovFreq: number;       // mm
  phaseFovPct: number;   // % (e.g. 75 - 100)
  matrixFreq: number;    // e.g. 256, 320, 512
  matrixPhase: number;   // e.g. 192, 256, 320
  sliceThickness: number;// mm
  sliceGapPct: number;   // %
  numSlices: number;     // count
  nex: number;           // NSA / averages (0.5 - 6)
  etl: number;           // Turbo factor (used when FSE or IR)
  bandwidth: number;     // Hz/pixel (80 - 800)
  parallelFactor: number;// R = 1, 1.5, 2, 3, 4
}

export interface TissueSignals {
  csf: SignalIntensityLevel;
  fat: SignalIntensityLevel;
  whiteMatter: SignalIntensityLevel;
  grayMatter: SignalIntensityLevel;
  muscle: SignalIntensityLevel;
  corticalBone: SignalIntensityLevel;
  edemaTumor: SignalIntensityLevel;
  subacuteBlood: SignalIntensityLevel;
  calciumHemosiderin: SignalIntensityLevel;
}

export interface PulseSequence {
  id: string;
  code: string;
  nameVi: string;
  nameEn: string;
  category: SequenceCategory;
  shortDesc: string;
  physicsMechanism: string;
  typicalParams: {
    tr15T: string;
    te15T: string;
    ti?: string;
    flipAngle?: string;
    notes3T: string;
  };
  vendorNames: {
    siemens: string;
    ge: string;
    philips: string;
    canon: string;
  };
  tissueSignals: TissueSignals;
  clinicalIndications: string[];
  advantages: string[];
  limitations: string[];
  labPreset: Partial<PhysicsParams>;
}

export interface VendorAcronymMapping {
  id: string;
  genericName: string;
  category: string;
  siemens: string;
  ge: string;
  philips: string;
  canon: string;
  clinicalRole: string;
}

export interface ProtocolSequenceRow {
  id: string;
  plane: PlaneType;
  sequenceName: string;
  sequenceId?: string; // links to PulseSequence.id
  trTe: string;
  sliceGap: string;
  fov: string;
  matrix: string;
  estTime: string;
  purpose: string;
  isContrast?: boolean;
  labPreset?: Partial<PhysicsParams>;
}

export interface PathologyAddon {
  id: string;
  nameVi: string;
  nameEn: string;
  triggerNote: string;
  requiresContrast: boolean;
  addedSequences: ProtocolSequenceRow[];
}

export interface SlicePlaneGuide {
  plane: 'Axial' | 'Sagittal' | 'Coronal';
  referenceLine: string;
  angulation: string;
  coverage: string;
  phaseDirection: string;
  keyTip: string;
}

export interface ContrastProtocol {
  required: 'Không bắt buộc' | 'Tùy bệnh lý' | 'Bắt buộc';
  agent: string;
  dose: string;
  injectionRate: string;
  salineFlush: string;
  timingPhases: string[];
  safetyReminder: string;
}

export interface MRIProtocol {
  id: string;
  region: AnatomicalRegion;
  titleVi: string;
  titleEn: string;
  summary: string;
  estimatedTotalTime: string;
  fieldRecommendation: string;
  coil: string;
  patientPosition: string;
  patientPrep: string[];
  sliceGuides: SlicePlaneGuide[];
  coreSequences: ProtocolSequenceRow[];
  pathologyAddons: PathologyAddon[];
  contrast: ContrastProtocol;
  consoleTips: string[];
  isCustom?: boolean;
  createdAt?: string;
}

export interface SavedLabPreset {
  id: string;
  name: string;
  note?: string;
  params: PhysicsParams;
  createdAt: string;
}

export interface UserLibraryState {
  bookmarkedProtocols: string[];
  bookmarkedSequences: string[];
  protocolNotes: Record<string, string>;
  customProtocols: MRIProtocol[];
  savedLabPresets: SavedLabPreset[];
}
