import { z } from 'zod';
import { KPI_GROUPS } from './types.js';

const nonNegative = z.number().finite().nonnegative();

export const groupWeightsSchema = z.object(
  Object.fromEntries(KPI_GROUPS.map((g) => [g, nonNegative])) as Record<
    (typeof KPI_GROUPS)[number],
    typeof nonNegative
  >,
);

export const assessmentInputSchema = z.object({
  values: z.record(z.string().max(64), z.number().finite()),
  groupWeights: groupWeightsSchema.optional(),
  kpiWeights: z.record(z.string().max(64), nonNegative).optional(),
});

export type AssessmentInput = z.infer<typeof assessmentInputSchema>;
