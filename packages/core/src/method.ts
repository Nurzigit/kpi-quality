import { KPI_CATALOG } from './catalog.js';
import {
  KPI_GROUPS,
  type Assessment,
  type GroupScore,
  type GroupWeights,
  type KpiDefinition,
  type KpiScore,
  type KpiValues,
  type KpiWeights,
  type QualityLevel,
} from './types.js';

export const DEFAULT_GROUP_WEIGHTS: GroupWeights = {
  time: 0.25,
  cost: 0.25,
  quality: 0.25,
  process: 0.25,
};

/** Пороги интерпретации Q. Уточняются по диссертации. */
export const LEVEL_THRESHOLDS = { high: 0.85, acceptable: 0.65 } as const;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/**
 * Нормализация KPI к [0, 1] по min–max шкале:
 * «больше — лучше»: (x − min) / (max − min); «меньше — лучше»: (max − x) / (max − min).
 */
export function normalize(
  value: number,
  def: Pick<KpiDefinition, 'min' | 'max' | 'direction'>,
): number {
  if (!Number.isFinite(value)) throw new RangeError('KPI value must be a finite number');
  const span = def.max - def.min;
  if (span <= 0) throw new RangeError('KPI scale must have max > min');
  const raw = def.direction === 'higher' ? (value - def.min) / span : (def.max - value) / span;
  return clamp01(raw);
}

export function levelOf(q: number): QualityLevel {
  if (q >= LEVEL_THRESHOLDS.high) return 'high';
  if (q >= LEVEL_THRESHOLDS.acceptable) return 'acceptable';
  return 'low';
}

/** Взвешенное среднее с перенормировкой весов (пропущенные элементы не тянут оценку вниз). */
function weightedMean(items: { score: number; weight: number }[]): number | null {
  const total = items.reduce((s, i) => s + i.weight, 0);
  if (total <= 0) return null;
  return items.reduce((s, i) => s + i.score * i.weight, 0) / total;
}

export interface AssessOptions {
  groupWeights?: GroupWeights;
  kpiWeights?: KpiWeights;
  catalog?: readonly KpiDefinition[];
}

/**
 * Интегральная оценка качества проекта:
 * Q_g = Σ wᵢ·nᵢ внутри группы, Q = Σ W_g·Q_g по группам (веса нормируются к 1).
 */
export function assess(values: KpiValues, options: AssessOptions = {}): Assessment {
  const catalog = options.catalog ?? KPI_CATALOG;
  const groupWeights = options.groupWeights ?? DEFAULT_GROUP_WEIGHTS;
  const kpiWeights = options.kpiWeights ?? {};

  let measured = 0;
  const groups: GroupScore[] = KPI_GROUPS.map((group) => {
    const kpis: KpiScore[] = [];
    for (const def of catalog) {
      if (def.group !== group) continue;
      const value = values[def.id];
      if (value === undefined) continue;
      measured++;
      const weight = kpiWeights[def.id] ?? 1;
      if (weight < 0) throw new RangeError(`Weight of ${def.id} must be ≥ 0`);
      kpis.push({ id: def.id, group, value, normalized: normalize(value, def), weight });
    }
    const score = weightedMean(kpis.map((k) => ({ score: k.normalized, weight: k.weight })));
    return { group, score, weight: groupWeights[group], kpis };
  });

  const scored = groups.filter((g): g is GroupScore & { score: number } => g.score !== null);
  const totalWeight = scored.reduce((s, g) => s + g.weight, 0);
  for (const g of groups)
    g.weight = g.score === null || totalWeight <= 0 ? 0 : g.weight / totalWeight;

  const q = weightedMean(scored) ?? 0;
  const weakZones = scored
    .filter((g) => g.score < LEVEL_THRESHOLDS.acceptable)
    .sort((a, b) => a.score - b.score)
    .map((g) => g.group);

  return {
    q,
    level: levelOf(q),
    groups,
    weakZones,
    coverage: catalog.length ? measured / catalog.length : 0,
  };
}
