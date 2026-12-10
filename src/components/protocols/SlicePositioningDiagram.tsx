import { useState } from 'react';
import { Crosshair, Compass, Layers, ArrowRightLeft, Lightbulb } from 'lucide-react';
import type { AnatomicalRegion, SlicePlaneGuide } from '@/types/mri';
import { cn } from '@/lib/utils';

interface SlicePositioningDiagramProps {
  region: AnatomicalRegion;
  guides: SlicePlaneGuide[];
}

function getSliceAngles(region: AnatomicalRegion, plane: 'Axial' | 'Sagittal' | 'Coronal') {
  if (region === 'brain' || region === 'vascular') {
    if (plane === 'Axial') return { angle: -12, hasSatBand: region === 'vascular', satLabel: 'Walking Sup. Sat Band' };
    if (plane === 'Coronal') return { angle: 12, hasSatBand: false, satLabel: '' };
    return { angle: 0, hasSatBand: false, satLabel: '' };
  }
  if (region === 'spine') {
    if (plane === 'Axial') return { angle: -8, hasSatBand: true, satLabel: 'Anterior Sat Band' };
    if (plane === 'Sagittal') return { angle: 0, hasSatBand: true, satLabel: 'Anterior Sat Band' };
    return { angle: 0, hasSatBand: false, satLabel: '' };
  }
  if (region === 'msk') {
    if (plane === 'Sagittal') return { angle: -10, hasSatBand: false, satLabel: '' };
    if (plane === 'Coronal') return { angle: 14, hasSatBand: false, satLabel: '' };
    return { angle: 0, hasSatBand: false, satLabel: '' };
  }
  return { angle: 0, hasSatBand: false, satLabel: '' };
}

function AnatomySilhouette({ region, plane }: { region: AnatomicalRegion; plane: 'Axial' | 'Sagittal' | 'Coronal' }) {
  if (region === 'brain' || region === 'vascular') {
    if (plane === 'Axial') {
      // Planning Axial on Sagittal scout
      return (
        <g stroke="#334155" fill="#0f172a" strokeWidth="1.5">
          <path d="M78,162 C55,155 44,125 48,95 C52,55 82,36 122,38 C162,40 185,68 182,108 C180,132 166,148 152,155 L145,178 L112,178 L108,162 Z" />
          <path d="M88,92 C102,76 135,76 148,96" fill="none" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="115" cy="112" r="5" fill="#1e293b" stroke="#64748b" />
          <text x="148" y="88" fill="#64748b" fontSize="8" stroke="none">AC–PC</text>
        </g>
      );
    }
    return (
      <g stroke="#334155" fill="#0f172a" strokeWidth="1.5">
        <ellipse cx="115" cy="105" rx="60" ry="70" />
        <line x1="115" y1="36" x2="115" y2="174" stroke="#475569" strokeDasharray="3 3" />
        <ellipse cx="96" cy="96" rx="10" ry="18" fill="#020617" stroke="#475569" />
        <ellipse cx="134" cy="96" rx="10" ry="18" fill="#020617" stroke="#475569" />
      </g>
    );
  }

  if (region === 'spine') {
    return (
      <g stroke="#334155" fill="#0f172a" strokeWidth="1.5">
        {[42, 68, 94, 120, 146].map((y, idx) => (
          <g key={y}>
            <rect x={92 + idx * 2} y={y} width="34" height="20" rx="3" />
            {idx < 4 && <rect x={94 + idx * 2} y={y + 21} width="30" height="4" rx="1" fill="#1e293b" stroke="#475569" />}
          </g>
        ))}
        {/* Spinal canal */}
        <path d="M134,38 Q144,105 142,172" fill="none" stroke="#64748b" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
      </g>
    );
  }

  if (region === 'msk') {
    return (
      <g stroke="#334155" fill="#0f172a" strokeWidth="1.5">
        {/* Joint bone silhouette (femur/tibia or humerus/glenoid) */}
        <path d="M90,32 L140,32 L148,88 C148,98 135,104 126,98 C120,94 110,94 104,98 C95,104 82,98 82,88 Z" />
        <path d="M84,112 C95,106 135,106 146,112 L138,176 L92,176 Z" />
        <line x1="106" y1="95" x2="124" y2="112" stroke="#38bdf8" strokeWidth="2" strokeDasharray="2 2" opacity="0.8" />
      </g>
    );
  }

  // Abdomen / Pelvis torso cross-section
  return (
    <g stroke="#334155" fill="#0f172a" strokeWidth="1.5">
      <ellipse cx="115" cy="105" rx="74" ry="52" />
      <path d="M58,92 C64,74 108,72 122,92 C126,108 98,125 66,116 Z" fill="#172033" stroke="#475569" />
      <ellipse cx="152" cy="105" rx="18" ry="14" fill="#172033" stroke="#475569" />
      <circle cx="115" cy="134" r="11" fill="#1e293b" stroke="#64748b" />
    </g>
  );
}

export function SlicePositioningDiagram({ region, guides }: SlicePositioningDiagramProps) {
  const [activePlane, setActivePlane] = useState<'Axial' | 'Sagittal' | 'Coronal'>(
    guides[0]?.plane ?? 'Axial'
  );

  const currentGuide = guides.find((g) => g.plane === activePlane) ?? guides[0];
  if (!currentGuide) return null;

  const { angle, hasSatBand, satLabel } = getSliceAngles(region, currentGuide.plane);
  const scoutLabel =
    currentGuide.plane === 'Axial'
      ? 'Định vị trên Scout Sagittal / Coronal'
      : currentGuide.plane === 'Sagittal'
        ? 'Định vị trên Scout Axial / Coronal'
        : 'Định vị trên Scout Sagittal / Axial';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-white dark:bg-[#0f1724] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-[#1e2d42] bg-slate-50/70 dark:bg-[#0b1220]">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-cyan-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Hướng dẫn Định vị Lát cắt (Slice Planning)
          </h3>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-[#152033] p-1">
          {guides.map((g) => (
            <button
              key={g.plane}
              type="button"
              onClick={() => setActivePlane(g.plane)}
              className={cn(
                'px-3 py-1 rounded-md text-xs font-semibold transition-all',
                activePlane === g.plane
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              )}
            >
              {g.plane}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4">
        {/* Console Scout SVG Viewport */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="relative rounded-lg bg-[#05080f] border border-[#1e2d42] p-3 flex flex-col items-center justify-center min-h-[235px]">
            <div className="w-full flex items-center justify-between text-[10px] font-mono-num text-cyan-400/80 mb-1">
              <span>PLAN: {currentGuide.plane.toUpperCase()}</span>
              <span>ANG: {angle > 0 ? `+${angle}°` : `${angle}°`}</span>
            </div>

            <svg
              viewBox="0 0 230 205"
              className="w-full max-w-[240px] h-auto"
              role="img"
              aria-label={`Minh họa định vị lát cắt ${currentGuide.plane}`}
            >
              {/* Faint PACS grid */}
              <defs>
                <pattern id="pacsGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.5" opacity="0.45" />
                </pattern>
                <pattern id="satHatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#f59e0b" strokeWidth="1.5" opacity="0.65" />
                </pattern>
              </defs>
              <rect x="0" y="0" width="230" height="205" fill="url(#pacsGrid)" />

              <AnatomySilhouette region={region} plane={currentGuide.plane} />

              {/* Slice Stack Box */}
              <g transform={`rotate(${angle}, 115, 105)`}>
                <rect
                  x="45"
                  y="54"
                  width="140"
                  height="102"
                  fill="rgba(34, 211, 238, 0.06)"
                  stroke="#facc15"
                  strokeWidth="1.5"
                />
                {[66, 79, 92, 105, 118, 131, 144].map((y, i) => (
                  <line
                    key={y}
                    x1="46"
                    y1={y}
                    x2="184"
                    y2={y}
                    stroke={i === 3 ? '#22d3ee' : '#facc15'}
                    strokeWidth={i === 3 ? '1.6' : '0.9'}
                    strokeDasharray={i === 3 ? undefined : '4 3'}
                    opacity={i === 3 ? 0.95 : 0.7}
                  />
                ))}
                {/* Center cross */}
                <circle cx="115" cy="105" r="3" fill="#22d3ee" />
              </g>

              {/* Optional Saturation Band */}
              {hasSatBand && (
                <g>
                  <rect
                    x={region === 'vascular' ? 40 : 28}
                    y={region === 'vascular' ? 24 : 46}
                    width={region === 'vascular' ? 150 : 22}
                    height={region === 'vascular' ? 18 : 118}
                    fill="url(#satHatch)"
                    stroke="#f59e0b"
                    strokeWidth="1"
                    strokeDasharray="3 2"
                  />
                  <text
                    x={region === 'vascular' ? 115 : 16}
                    y={region === 'vascular' ? 18 : 196}
                    textAnchor={region === 'vascular' ? 'middle' : 'start'}
                    fill="#fbbf24"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    SAT: {satLabel}
                  </text>
                </g>
              )}

              {/* Phase direction indicator */}
              <g transform="translate(178, 186)">
                <line x1="0" y1="0" x2="28" y2="0" stroke="#22d3ee" strokeWidth="1.4" />
                <polygon points="28,-3 34,0 28,3" fill="#22d3ee" />
                <text x="-4" y="3" textAnchor="end" fill="#22d3ee" fontSize="8" fontFamily="JetBrains Mono, monospace">
                  PE
                </text>
              </g>
            </svg>

            <div className="w-full text-center text-[11px] text-slate-400 mt-1">{scoutLabel}</div>
          </div>
        </div>

        {/* Planning Details */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-3 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg bg-slate-50 dark:bg-[#0b1220] border border-slate-200 dark:border-[#1e2d42] p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-cyan-600 dark:text-cyan-400 mb-1">
                <Compass className="w-3.5 h-3.5" /> Mốc giải phẫu (Landmark)
              </div>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed text-[13px]">
                {currentGuide.referenceLine}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 dark:bg-[#0b1220] border border-slate-200 dark:border-[#1e2d42] p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400 mb-1">
                <Crosshair className="w-3.5 h-3.5" /> Góc nghiêng (Angulation)
              </div>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed text-[13px]">
                {currentGuide.angulation}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 dark:bg-[#0b1220] border border-slate-200 dark:border-[#1e2d42] p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-600 dark:text-emerald-400 mb-1">
                <Layers className="w-3.5 h-3.5" /> Vùng phủ (Coverage)
              </div>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed text-[13px]">
                {currentGuide.coverage}
              </p>
            </div>

            <div className="rounded-lg bg-slate-50 dark:bg-[#0b1220] border border-slate-200 dark:border-[#1e2d42] p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400 mb-1">
                <ArrowRightLeft className="w-3.5 h-3.5" /> Chiều mã hóa pha (Phase Dir)
              </div>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed text-[13px] font-medium">
                {currentGuide.phaseDirection}
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200 dark:border-cyan-500/30 p-3 flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-[13px] text-cyan-950 dark:text-cyan-100 leading-relaxed">
              <span className="font-semibold">Mẹo định vị: </span>
              {currentGuide.keyTip}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
