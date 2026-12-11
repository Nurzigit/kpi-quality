import { assess, type AssessmentInput } from '@kpi/core';
import { AssessmentModel } from './assessment.model.js';

/** Расчёт без сохранения: используется калькулятором на сайте. */
export const calculate = (input: AssessmentInput) =>
  assess(input.values, { groupWeights: input.groupWeights, kpiWeights: input.kpiWeights });

export async function save(projectName: string, input: AssessmentInput) {
  const result = calculate(input);
  const doc = await AssessmentModel.create({
    projectName,
    ...input,
    q: result.q,
    level: result.level,
    weakZones: result.weakZones,
  });
  return { id: doc.id as string, ...result };
}

export const list = (limit: number) =>
  AssessmentModel.find({}, { projectName: 1, q: 1, level: 1, weakZones: 1, createdAt: 1 })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
