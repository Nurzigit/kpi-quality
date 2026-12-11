import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import type { Env } from './config/env.js';
import type { Logger } from './logger.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { assessmentsRouter } from './modules/assessments/assessment.routes.js';
import { healthRouter } from './modules/health/health.routes.js';
import { kpiRouter } from './modules/kpi/kpi.routes.js';

/**
 * Фабрика приложения. Новый модуль (например, ai, weights, forecast, integrations)
 * подключается одной строкой ниже.
 */
export function createApp(env: Pick<Env, 'CORS_ORIGIN' | 'NODE_ENV'>, logger: Logger) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()) }));
  app.use(express.json({ limit: '100kb' }));
  app.use(pinoHttp({ logger, autoLogging: env.NODE_ENV !== 'test' }));

  const api = express.Router();
  api.use(
    rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: 'draft-8', legacyHeaders: false }),
  );
  api.use('/health', healthRouter);
  api.use('/kpi', kpiRouter);
  api.use('/assessments', assessmentsRouter);
  app.use('/api', api);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
