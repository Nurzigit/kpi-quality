import { assess, type AssessmentInput } from '@kpi/core';
import { AssessmentModel } from './assessment.model.js';

export const calculate = (input: AssessmentInput) =>
  assess(input.values, { groupWeights: input.groupWeights, kpiWeights: input.kpiWeights });

export async function save(userId: string, projectName: string, input: AssessmentInput) {
  const result = calculate(input);
  const doc = await AssessmentModel.create({
    userId,
    projectName,
    ...input,
    q: result.q,
    level: result.level,
    weakZones: result.weakZones,
  });
  return { id: String(doc._id), projectName, createdAt: doc.createdAt, ...result };
}

export const list = (userId: string, limit: number) =>
  AssessmentModel.find({ userId }, { projectName: 1, q: 1, level: 1, weakZones: 1, createdAt: 1 })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

/** История Q проекта в хронологическом порядке (для прогноза). */
export const history = (userId: string, projectName: string, limit = 50) =>
  AssessmentModel.find({ userId, projectName }, { q: 1, createdAt: 1 })
    .sort({ createdAt: 1 })
    .limit(limit)
    .lean();
