import { KPI_GROUPS, type GroupWeights, type KpiGroup } from './types.js';

/** Индексы случайной согласованности Саати для n = 1..10. */
const RANDOM_INDEX = [0, 0, 0.58, 0.9, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49];

export interface AhpResult {
  weights: number[];
  lambdaMax: number;
  /** Индекс согласованности CI = (λmax − n) / (n − 1). */
  ci: number;
  /** Отношение согласованности CR = CI / RI; приемлемо при CR < 0,1. */
  cr: number;
  consistent: boolean;
}

/**
 * Метод анализа иерархий: веса по матрице попарных сравнений
 * (среднее геометрическое строк), λmax, CI и CR.
 */
export function ahp(matrix: readonly (readonly number[])[]): AhpResult {
  const n = matrix.length;
  if (n < 2 || n > RANDOM_INDEX.length) throw new RangeError('AHP matrix size must be 2..10');
  for (const row of matrix) {
    if (row.length !== n) throw new RangeError('AHP matrix must be square');
    if (row.some((x) => !(x > 0) || !Number.isFinite(x)))
      throw new RangeError('AHP values must be positive');
  }

  const gm = matrix.map((row) =>
    Math.pow(
      row.reduce((p, x) => p * x, 1),
      1 / n,
    ),
  );
  const sum = gm.reduce((a, b) => a + b, 0);
  const weights = gm.map((g) => g / sum);

  const lambdaMax =
    matrix.reduce(
      (acc, row, i) => acc + row.reduce((s, x, j) => s + x * weights[j]!, 0) / weights[i]!,
      0,
    ) / n;
  const ci = n > 2 ? (lambdaMax - n) / (n - 1) : 0;
  const ri = RANDOM_INDEX[n - 1]!;
  const cr = ri === 0 ? 0 : Math.max(0, ci / ri);
  return { weights, lambdaMax, ci, cr, consistent: cr < 0.1 };
}

/** Пара сравнения групп: значение > 1 — первая группа важнее, < 1 — вторая. */
export interface GroupComparison {
  a: KpiGroup;
  b: KpiGroup;
  value: number;
}

/** Строит матрицу для четырёх групп KPI из попарных сравнений и считает веса. */
export function ahpGroupWeights(
  comparisons: readonly GroupComparison[],
): AhpResult & { groupWeights: GroupWeights } {
  const idx = (g: KpiGroup) => KPI_GROUPS.indexOf(g);
  const m = KPI_GROUPS.map(() => KPI_GROUPS.map(() => 1));
  for (const { a, b, value } of comparisons) {
    const i = idx(a);
    const j = idx(b);
    if (i === j) continue;
    m[i]![j] = value;
    m[j]![i] = 1 / value;
  }
  const result = ahp(m);
  const groupWeights = Object.fromEntries(
    KPI_GROUPS.map((g, i) => [g, result.weights[i]!]),
  ) as Record<KpiGroup, number>;
  return { ...result, groupWeights };
}

/** Перевод позиции ползунка (−8..8) в шкалу Саати (1/9..9). */
export const saatyFromSlider = (x: number) => (x >= 0 ? x + 1 : 1 / (1 - x));
