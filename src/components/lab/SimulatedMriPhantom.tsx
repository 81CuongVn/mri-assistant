import type { PhysicsCalculationResult } from '@/lib/mri-physics';
import type { PhysicsParams } from '@/types/mri';

interface SimulatedMriPhantomProps {
  params: PhysicsParams;
  result: PhysicsCalculationResult;
}

export function SimulatedMriPhantom({ params, result }: SimulatedMriPhantomProps) {
  const byId = Object.fromEntries(result.tissueSignals.map((t) => [t.id, t]));
  const csfHex = byId.csf?.grayHex ?? '#111111';
  const fatHex = byId.fat?.grayHex ?? '#e5e5e5';
  const wmHex = byId.whiteMatter?.grayHex ?? '#999999';
  const gmHex = byId.grayMatter?.grayHex ?? '#777777';
  const edemaHex = byId.edema?.grayHex ?? '#cccccc';
  const muscleHex = byId.muscle?.grayHex ?? '#555555';

  // Visual noise overlay opacity inversely related to SNR
  const noiseOpacity = Math.max(0.02, Math.min(0.32, 16 / Math.max(20, result.relativeSnrPct)));

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#1e2d42] bg-[#04070d] p-4 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div>
          <div className="text-[10px] font-mono-num uppercase tracking-wider text-cyan-400">
            SIMULATED PHANTOM • {params.fieldStrength.toFixed(1)}T {params.family}
          </div>
          <div className="text-xs font-bold text-white mt-0.5">{result.contrastLabel}</div>
        </div>
        <div className="text-right font-mono-num text-[10px] text-slate-400">
          <div>TR {params.tr} / TE {params.te} ms</div>
          {params.family === 'IR' && <div className="text-cyan-300">TI {params.ti} ms</div>}
          {params.family === 'GRE' && <div className="text-indigo-300">FA {params.flipAngle}°</div>}
        </div>
      </div>

      <div className="relative flex items-center justify-center my-1">
        <svg
          viewBox="0 0 240 220"
          className="w-full max-w-[250px] h-auto"
          role="img"
          aria-label="Mô phỏng tương phản tín hiệu mô MRI thời gian thực"
        >
          <defs>
            <filter id="mriNoise">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.85"
                numOctaves="2"
                stitchTiles="stitch"
              />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>

          {/* Background air (void) */}
          <rect x="0" y="0" width="240" height="220" fill="#030508" rx="10" />

          {/* Subcutaneous scalp fat ring */}
          <ellipse cx="120" cy="110" rx="84" ry="96" fill={fatHex} />

          {/* Temporal muscle lateral pads */}
          <ellipse cx="42" cy="112" rx="7" ry="26" fill={muscleHex} />
          <ellipse cx="198" cy="112" rx="7" ry="26" fill={muscleHex} />

          {/* Cortical skull bone (Signal Void) */}
          <ellipse cx="120" cy="110" rx="76" ry="88" fill="#06080c" />

          {/* Subarachnoid CSF rim */}
          <ellipse cx="120" cy="110" rx="71" ry="82" fill={csfHex} />

          {/* Cerebral Cortex (Gray Matter) */}
          <ellipse cx="120" cy="110" rx="66" ry="77" fill={gmHex} />

          {/* Subcortical White Matter */}
          <ellipse cx="120" cy="110" rx="55" ry="65" fill={wmHex} />

          {/* Interhemispheric fissure (CSF) */}
          <line x1="120" y1="33" x2="120" y2="187" stroke={csfHex} strokeWidth="2.5" />

          {/* Deep Gray Nuclei (Thalami / Basal Ganglia) */}
          <ellipse cx="102" cy="118" rx="10" ry="16" fill={gmHex} />
          <ellipse cx="138" cy="118" rx="10" ry="16" fill={gmHex} />

          {/* Lateral Ventricles (CSF) */}
          <path
            d="M118,86 C104,84 96,98 106,114 C112,122 117,114 118,104 Z"
            fill={csfHex}
          />
          <path
            d="M122,86 C136,84 144,98 134,114 C128,122 123,114 122,104 Z"
            fill={csfHex}
          />

          {/* Focal Pathology: Edema / Tumor Lesion (Left-side viewer = Patient Right Hemisphere) */}
          <ellipse cx="84" cy="96" rx="15" ry="12" fill={edemaHex} opacity="0.95" />
          <circle cx="84" cy="96" r="15" fill="none" stroke="#f43f5e" strokeWidth="0.9" strokeDasharray="3 2" opacity="0.7" />

          {/* Simulated SNR noise grain */}
          <rect
            x="0"
            y="0"
            width="240"
            height="220"
            filter="url(#mriNoise)"
            opacity={noiseOpacity}
            style={{ mixBlendMode: 'overlay' }}
          />

          {/* Orientation markers */}
          <text x="120" y="15" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono, monospace">A</text>
          <text x="120" y="213" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono, monospace">P</text>
          <text x="12" y="114" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono, monospace">R</text>
          <text x="224" y="114" fill="#64748b" fontSize="9" fontFamily="JetBrains Mono, monospace">L</text>
          <text x="48" y="82" fill="#fb7185" fontSize="8" fontFamily="JetBrains Mono, monospace">Tổn thương</text>
        </svg>
      </div>

      {/* Signal Readout Pills */}
      <div className="grid grid-cols-3 gap-1.5 mt-2">
        {result.tissueSignals.map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between gap-1.5 px-2 py-1 rounded bg-[#0c1322] border border-[#1a273d]"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-3 h-3 rounded-sm border border-slate-500/60 shrink-0"
                style={{ backgroundColor: t.grayHex }}
              />
              <span className="text-[10px] text-slate-300 truncate">{t.nameVi.split('/')[0].trim()}</span>
            </div>
            <span className="font-mono-num text-[10px] font-semibold text-cyan-300">
              {t.normalizedPct}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
