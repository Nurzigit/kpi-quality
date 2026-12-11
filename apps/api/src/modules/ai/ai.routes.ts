import {
  ahpGroupWeights,
  assessmentInputSchema,
  buildInsights,
  forecastQ,
  KPI_GROUPS,
} from '@kpi/core';
import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../../middleware/errors.js';
import * as assessments from '../assessments/assessment.service.js';
import { llmPrompt, ruleBasedText, SYSTEM_PROMPT } from './interpret.js';
import type { LlmProvider } from './llm.js';

const group = z.enum(KPI_GROUPS);
const ahpSchema = z.object({
  comparisons: z
    .array(
      z.object({
        a: group,
        b: group,
        value: z
          .number()
          .min(1 / 9)
          .max(9),
      }),
    )
    .max(16),
});
const interpretSchema = assessmentInputSchema.extend({
  question: z.string().trim().max(500).optional(),
});
const forecastQuery = z.object({
  project: z.string().trim().min(1).max(120),
  horizon: z.coerce.number().int().min(1).max(20).default(6),
});

export function aiRouter(llm: LlmProvider | null) {
  return Router()
    .post('/ahp', (req, res) => {
      res.json(ahpGroupWeights(ahpSchema.parse(req.body).comparisons));
    })
    .post('/interpret', async (req, res) => {
      const { question, ...input } = interpretSchema.parse(req.body);
      const assessment = assessments.calculate(input);
      const insights = buildInsights(assessment);
      let text = ruleBasedText(insights);
      let source: 'rules' | 'llm' = 'rules';
      if (llm) {
        try {
          text = await llm.complete(SYSTEM_PROMPT, llmPrompt(insights, question));
          source = 'llm';
        } catch (err) {
          req.log.warn({ err }, 'LLM unavailable, falling back to rules');
        }
      }
      res.json({ assessment, insights, text, source });
    })
    .get('/forecast', async (req, res) => {
      const { project, horizon } = forecastQuery.parse(req.query);
      const points = await assessments.history(req.user!.id, project);
      if (points.length < 2)
        throw new HttpError(422, 'Need at least two saved assessments of this project');
      const history = points.map((p) => ({ q: p.q, date: p.createdAt }));
      res.json({
        history,
        ...forecastQ(
          history.map((h) => h.q),
          horizon,
        ),
      });
    });
}
