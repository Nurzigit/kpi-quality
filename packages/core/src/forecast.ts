import { LEVEL_THRESHOLDS } from './method.js';

export interface ForecastResult {
  /** Изменение Q за один шаг (оценку) по линейному тренду. */
  slope: number;
  intercept: number;
  /** Прогноз Q на следующие шаги. */
  projected: number[];
  /** Через сколько шагов Q опустится ниже порога; null — не опустится в горизонте или тренд растущий. */
  stepsUntilThreshold: number | null;
  risk: 'low' | 'medium' | 'high';
}

/** Линейный тренд (МНК) по истории Q и прогноз на `horizon` шагов. */
export function forecastQ(
  history: readonly number[],
  horizon = 6,
  threshold: number = LEVEL_THRESHOLDS.acceptable,
): ForecastResult {
  const n = history.length;
  if (n < 2) throw new RangeError('Need at least two assessments for a forecast');
  const xs = history.map((_, i) => i);
  const mx = (n - 1) / 2;
  const my = history.reduce((a, b) => a + b, 0) / n;
  const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const sxy = xs.reduce((s, x, i) => s + (x - mx) * (history[i]! - my), 0);
  const slope = sxy / sxx;
  const intercept = my - slope * mx;

  const at = (x: number) => Math.min(1, Math.max(0, intercept + slope * x));
  const projected = Array.from({ length: horizon }, (_, k) => at(n + k));

  let stepsUntilThreshold: number | null = null;
  if (history[n - 1]! < threshold) stepsUntilThreshold = 0;
  else {
    const idx = projected.findIndex((q) => q < threshold);
    if (idx >= 0) stepsUntilThreshold = idx + 1;
  }
  const risk =
    stepsUntilThreshold === null
      ? 'low'
      : stepsUntilThreshold <= Math.ceil(horizon / 2)
        ? 'high'
        : 'medium';
  return { slope, intercept, projected, stepsUntilThreshold, risk };
}
