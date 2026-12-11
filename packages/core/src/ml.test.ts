import { describe, expect, it } from 'vitest';
import {
  ahp,
  ahpGroupWeights,
  assess,
  buildInsights,
  forecastQ,
  saatyFromSlider,
} from './index.js';

describe('ahp', () => {
  it('gives equal weights and CR = 0 for an all-ones matrix', () => {
    const r = ahp([
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ]);
    r.weights.forEach((w) => expect(w).toBeCloseTo(1 / 3));
    expect(r.cr).toBeCloseTo(0);
    expect(r.consistent).toBe(true);
  });

  it('matches a known consistent matrix', () => {
    // w = (0.5, 0.25, 0.25): a_ij = w_i / w_j
    const r = ahp([
      [1, 2, 2],
      [0.5, 1, 1],
      [0.5, 1, 1],
    ]);
    expect(r.weights[0]).toBeCloseTo(0.5);
    expect(r.lambdaMax).toBeCloseTo(3);
  });

  it('flags an inconsistent matrix', () => {
    const r = ahp([
      [1, 9, 1 / 9],
      [1 / 9, 1, 9],
      [9, 1 / 9, 1],
    ]);
    expect(r.consistent).toBe(false);
  });

  it('builds group weights from comparisons', () => {
    const r = ahpGroupWeights([{ a: 'quality', b: 'cost', value: 3 }]);
    expect(r.groupWeights.quality).toBeGreaterThan(r.groupWeights.cost);
    expect(Object.values(r.groupWeights).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });

  it('maps slider positions to the Saaty scale', () => {
    expect(saatyFromSlider(0)).toBe(1);
    expect(saatyFromSlider(8)).toBe(9);
    expect(saatyFromSlider(-2)).toBeCloseTo(1 / 3);
  });
});

describe('forecastQ', () => {
  it('detects a falling trend and when Q crosses the threshold', () => {
    const r = forecastQ([0.9, 0.87, 0.84, 0.81, 0.78], 6);
    expect(r.slope).toBeCloseTo(-0.03);
    expect(r.stepsUntilThreshold).toBe(5);
    expect(r.risk).toBe('medium');
  });

  it('reports low risk for a rising trend', () => {
    const r = forecastQ([0.7, 0.75, 0.8]);
    expect(r.stepsUntilThreshold).toBeNull();
    expect(r.risk).toBe('low');
  });

  it('needs at least two points', () => {
    expect(() => forecastQ([0.8])).toThrow(RangeError);
  });
});

describe('buildInsights', () => {
  it('ranks KPIs by potential Q gain', () => {
    const a = assess({ testCoverage: 40, defectDensity: 1, onTimeTasks: 95 });
    const r = buildInsights(a);
    expect(r.priorities[0]?.kpiId).toBe('testCoverage');
    expect(r.priorities[0]?.qGain).toBeGreaterThan(0);
    expect(r.strongest).toBe('time');
  });
});
