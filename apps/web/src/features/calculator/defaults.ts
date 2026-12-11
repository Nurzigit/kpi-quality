import { DEFAULT_GROUP_WEIGHTS, type GroupWeights } from '@kpi/core';

/** Стартовые значения — тестовый проект из статьи (Q ≈ 0,79). */
export const DEFAULT_VALUES: Record<string, number> = {
  onTimeTasks: 85,
  scheduleDeviation: 10,
  releaseCycle: 14,
  budgetDeviation: 12,
  defectFixCost: 6,
  resourceOverrun: 1.1,
  defectDensity: 3,
  testCoverage: 60,
  criticalBugsPerRelease: 1,
  userSatisfaction: 80,
  automatedTestShare: 55,
  taskLeadTime: 4,
  codeReviewCompliance: 90,
  integrationFrequency: 15,
};

export const DEFAULT_WEIGHTS: GroupWeights = DEFAULT_GROUP_WEIGHTS;
export const DEFAULT_PROJECT = 'Демо-проект';

/** Шаг ползунка по ширине шкалы. */
export const stepFor = (min: number, max: number) =>
  max - min <= 2 ? 0.05 : max - min <= 10 ? 0.5 : 1;
