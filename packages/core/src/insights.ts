import { KPI_CATALOG } from './catalog.js';
import type { Assessment, KpiDefinition, KpiGroup } from './types.js';

export interface KpiInsight {
  kpiId: string;
  group: KpiGroup;
  value: number;
  target: number;
  normalized: number;
  /** Насколько вырастет Q, если KPI достигнет цели (при текущих весах). */
  qGain: number;
}

export interface Insights {
  level: Assessment['level'];
  q: number;
  weakZones: KpiGroup[];
  strongest: KpiGroup | null;
  /** KPI, отстающие от цели, отсортированы по потенциальному приросту Q. */
  priorities: KpiInsight[];
}

const normalizeTo = (def: KpiDefinition, v: number) => {
  const span = def.max - def.min;
  const raw = def.direction === 'higher' ? (v - def.min) / span : (def.max - v) / span;
  return Math.min(1, Math.max(0, raw));
};

/** Структурированная интерпретация оценки: что слабое и что даст наибольший прирост Q. */
export function buildInsights(
  a: Assessment,
  catalog: readonly KpiDefinition[] = KPI_CATALOG,
  limit = 3,
): Insights {
  const priorities: KpiInsight[] = [];
  for (const g of a.groups) {
    const totalW = g.kpis.reduce((s, k) => s + k.weight, 0);
    for (const k of g.kpis) {
      const def = catalog.find((d) => d.id === k.id);
      if (!def || totalW <= 0) continue;
      const targetN = normalizeTo(def, def.target);
      if (k.normalized >= targetN) continue;
      const qGain = ((targetN - k.normalized) * k.weight * g.weight) / totalW;
      priorities.push({
        kpiId: k.id,
        group: g.group,
        value: k.value,
        target: def.target,
        normalized: k.normalized,
        qGain,
      });
    }
  }
  priorities.sort((x, y) => y.qGain - x.qGain);
  const scored = a.groups.filter((g) => g.score !== null);
  const strongest = scored.length
    ? scored.reduce((b, g) => (g.score! > b.score! ? g : b)).group
    : null;
  return {
    level: a.level,
    q: a.q,
    weakZones: a.weakZones,
    strongest,
    priorities: priorities.slice(0, limit),
  };
}
