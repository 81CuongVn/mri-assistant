import { describe, it, expect } from 'vitest';
import {
  calculateMriPhysics,
  computeTissueSignal,
  DEFAULT_BASELINE_PARAMS,
  TISSUE_PROFILES,
  classifyContrast,
} from './mri-physics';

describe('MRI Physics Engine', () => {
  it('calculates voxel dimensions and isotropic status accurately', () => {
    const res = calculateMriPhysics({
      ...DEFAULT_BASELINE_PARAMS,
      fovFreq: 256,
      phaseFovPct: 100,
      matrixFreq: 256,
      matrixPhase: 256,
      sliceThickness: 1.0,
    });

    expect(res.voxelX).toBeCloseTo(1.0, 3);
    expect(res.voxelY).toBeCloseTo(1.0, 3);
    expect(res.voxelZ).toBeCloseTo(1.0, 3);
    expect(res.voxelVolume).toBeCloseTo(1.0, 3);
    expect(res.isIsotropic).toBe(true);
  });

  it('follows sqrt(2) SNR scaling and 2x scan time when doubling NEX', () => {
    const base = { ...DEFAULT_BASELINE_PARAMS, nex: 1 };
    const doubled = { ...DEFAULT_BASELINE_PARAMS, nex: 2 };

    const r1 = calculateMriPhysics(base, base);
    const r2 = calculateMriPhysics(doubled, base);

    expect(r1.relativeSnrPct).toBeCloseTo(100, 1);
    expect(r2.relativeSnrPct).toBeCloseTo(Math.SQRT2 * 100, 1);
    expect(r2.scanTimeSeconds).toBeCloseTo(r1.scanTimeSeconds * 2, 2);
  });

  it('scales SNR by 2x and SAR by ~4x when switching from 1.5T to 3.0T', () => {
    const p15 = { ...DEFAULT_BASELINE_PARAMS, fieldStrength: 1.5 as const };
    const p30 = { ...DEFAULT_BASELINE_PARAMS, fieldStrength: 3.0 as const };

    const r15 = calculateMriPhysics(p15, p15);
    const r30 = calculateMriPhysics(p30, p15);

    expect(r30.relativeSnrPct).toBeCloseTo(200, 1);
    expect(r30.sarIndex / r15.sarIndex).toBeGreaterThan(3.5);
    expect(r30.sarIndex / r15.sarIndex).toBeLessThan(4.5);
  });

  it('nulls CSF near TI = 0.693 * T1_CSF in FLAIR and nulls Fat near TI = 0.693 * T1_Fat in STIR', () => {
    const csf = TISSUE_PROFILES.find((t) => t.id === 'csf')!;
    const fat = TISSUE_PROFILES.find((t) => t.id === 'fat')!;

    // 1.5T CSF T1 = 4000 -> null ~2770ms (with TR=9000 slight steady-state shift -> ~2500ms)
    const flairParams = {
      ...DEFAULT_BASELINE_PARAMS,
      fieldStrength: 1.5 as const,
      family: 'IR' as const,
      tr: 9000,
      te: 110,
      ti: 2450,
    };
    const csfSignalFlair = computeTissueSignal(csf, flairParams);
    expect(csfSignalFlair).toBeLessThan(0.08);
    expect(classifyContrast(flairParams)).toContain('FLAIR');

    // 1.5T Fat T1 = 260 -> null ~180ms
    const stirParams = {
      ...DEFAULT_BASELINE_PARAMS,
      fieldStrength: 1.5 as const,
      family: 'IR' as const,
      tr: 4000,
      te: 55,
      ti: 180,
    };
    const fatSignalStir = computeTissueSignal(fat, stirParams);
    expect(fatSignalStir).toBeLessThan(0.05);
    expect(classifyContrast(stirParams)).toContain('STIR');
  });

  it('computes water-fat chemical shift in pixels inversely proportional to bandwidth', () => {
    const lowBw = calculateMriPhysics({
      ...DEFAULT_BASELINE_PARAMS,
      fieldStrength: 3.0,
      bandwidth: 223.55,
    });
    const highBw = calculateMriPhysics({
      ...DEFAULT_BASELINE_PARAMS,
      fieldStrength: 3.0,
      bandwidth: 447.1,
    });

    expect(lowBw.chemicalShiftPx).toBeCloseTo(2.0, 1);
    expect(highBw.chemicalShiftPx).toBeCloseTo(1.0, 1);
  });
});
