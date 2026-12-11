import { describe, expect, it } from 'vitest';
import { KPI_CATALOG, assess, levelOf, normalize } from './index.js';

describe('normalize', () => {
  it('maps "higher is better" linearly and clamps', () => {
    const def = { min: 0, max: 100, direction: 'higher' as const };
    expect(normalize(80, def)).toBeCloseTo(0.8);
    expect(normalize(120, def)).toBe(1);
    expect(normalize(-5, def)).toBe(0);
  });

  it('inverts "lower is better"', () => {
    const def = { min: 0, max: 10, direction: 'lower' as const };
    expect(normalize(2, def)).toBeCloseTo(0.8);
    expect(normalize(0, def)).toBe(1);
  });

  it('rejects broken scales and values', () => {
    expect(() => normalize(1, { min: 5, max: 5, direction: 'higher' })).toThrow(RangeError);
    expect(() => normalize(Number.NaN, { min: 0, max: 1, direction: 'higher' })).toThrow(
      RangeError,
    );
  });
});

describe('levelOf', () => {
  it('uses the thresholds', () => {
    expect(levelOf(0.9)).toBe('high');
    expect(levelOf(0.7)).toBe('acceptable');
    expect(levelOf(0.3)).toBe('low');
  });
});

describe('assess', () => {
  it('gives Q = 1 when every KPI hits its best bound', () => {
    const best = Object.fromEntries(
      KPI_CATALOG.map((k) => [k.id, k.direction === 'higher' ? k.max : k.min]),
    );
    const r = assess(best);
    expect(r.q).toBeCloseTo(1);
    expect(r.level).toBe('high');
    expect(r.weakZones).toEqual([]);
    expect(r.coverage).toBe(1);
  });

  it('weights groups and reports weak zones from worst to best', () => {
    const r = assess(
      { testCoverage: 40, defectDensity: 6, onTimeTasks: 95, budgetDeviation: 30 },
      { groupWeights: { time: 1, cost: 1, quality: 2, process: 0 } },
    );
    const quality = r.groups.find((g) => g.group === 'quality')!;
    expect(quality.score).toBeCloseTo((0.4 + 0.4) / 2);
    // process has no data → its weight is redistributed
    expect(r.groups.find((g) => g.group === 'process')!.weight).toBe(0);
    expect(r.q).toBeCloseTo(0.25 * 0.95 + 0.25 * 0.4 + 0.5 * 0.4);
    expect(r.weakZones).toEqual(['cost', 'quality']);
  });

  it('respects KPI weights inside a group', () => {
    const r = assess({ testCoverage: 100, defectDensity: 10 }, { kpiWeights: { testCoverage: 3 } });
    expect(r.groups.find((g) => g.group === 'quality')!.score).toBeCloseTo(0.75);
  });

  it('returns Q = 0 and level low with no data', () => {
    const r = assess({});
    expect(r.q).toBe(0);
    expect(r.level).toBe('low');
    expect(r.coverage).toBe(0);
  });
});
