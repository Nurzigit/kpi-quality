import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import type { Env } from './config/env.js';
import type { Logger } from './logger.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { aiRouter } from './modules/ai/ai.routes.js';
import { createLlm, type LlmProvider } from './modules/ai/llm.js';
import { assessmentsRouter } from './modules/assessments/assessment.routes.js';
import { requireAuth } from './modules/auth/auth.middleware.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { healthRouter } from './modules/health/health.routes.js';
import type { Fetch } from './modules/integrations/github.service.js';
import { integrationsRouter } from './modules/integrations/integrations.routes.js';
import { kpiRouter } from './modules/kpi/kpi.routes.js';

export type AppConfig = Pick<
  Env,
  | 'CORS_ORIGIN'
  | 'NODE_ENV'
  | 'JWT_SECRET'
  | 'COOKIE_SECURE'
  | 'GITHUB_TOKEN'
  | 'LLM_PROVIDER'
  | 'ANTHROPIC_API_KEY'
  | 'LLM_MODEL'
>;

/** Зависимости, которые тесты подменяют (LLM, fetch для GitHub). */
export interface AppDeps {
  llm?: LlmProvider | null;
  fetchImpl?: Fetch;
}

/** Фабрика приложения: каждый модуль подключается одной строкой. */
export function createApp(cfg: AppConfig, logger: Logger, deps: AppDeps = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: cfg.CORS_ORIGIN.split(',').map((o) => o.trim()), credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(pinoHttp({ logger, autoLogging: cfg.NODE_ENV !== 'test' }));

  const auth = requireAuth(cfg.JWT_SECRET);
  const session = { secret: cfg.JWT_SECRET, secure: cfg.COOKIE_SECURE };

  const api = express.Router();
  api.use(
    rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: 'draft-8', legacyHeaders: false }),
  );
  api.use('/health', healthRouter);
  api.use('/kpi', kpiRouter);
  api.use('/auth', authRouter(session));
  // Калькулятор и всё, что с ним связано, — только для вошедших пользователей.
  api.use('/assessments', auth, assessmentsRouter);
  api.use('/ai', auth, aiRouter(deps.llm !== undefined ? deps.llm : createLlm(cfg)));
  api.use(
    '/integrations',
    auth,
    integrationsRouter({ githubToken: cfg.GITHUB_TOKEN, fetchImpl: deps.fetchImpl }),
  );
  app.use('/api', api);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
