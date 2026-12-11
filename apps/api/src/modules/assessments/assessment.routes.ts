import { assessmentInputSchema } from '@kpi/core';
import { Router } from 'express';
import { z } from 'zod';
import * as service from './assessment.service.js';

const saveSchema = assessmentInputSchema.extend({ projectName: z.string().trim().min(1).max(120) });
const listQuery = z.object({ limit: z.coerce.number().int().min(1).max(100).default(20) });

/** Все маршруты под requireAuth (см. app.ts): req.user гарантирован. */
export const assessmentsRouter = Router()
  .post('/calculate', (req, res) => {
    res.json(service.calculate(assessmentInputSchema.parse(req.body)));
  })
  .post('/', async (req, res) => {
    const { projectName, ...input } = saveSchema.parse(req.body);
    res.status(201).json(await service.save(req.user!.id, projectName, input));
  })
  .get('/', async (req, res) => {
    const { limit } = listQuery.parse(req.query);
    res.json(await service.list(req.user!.id, limit));
  });
