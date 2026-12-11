import { z } from 'zod';

const bool = z
  .enum(['true', 'false'])
  .default('false')
  .transform((v) => v === 'true');

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    MONGO_URI: z.string().min(1).default('mongodb://localhost:27017/kpi_quality'),
    CORS_ORIGIN: z.string().default('http://localhost:5173'),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .default('info'),
    /** Секрет подписи сессий. В продакшене обязателен и не короче 32 символов. */
    JWT_SECRET: z.string().default('dev-only-secret-change-me-dev-only-secret'),
    /** Ставить true за HTTPS: cookie сессии получит флаг Secure. */
    COOKIE_SECURE: bool,
    /** Необязательный токен GitHub: повышает лимит API и открывает приватные репозитории. */
    GITHUB_TOKEN: z.string().optional(),
    LLM_PROVIDER: z.enum(['none', 'anthropic']).default('none'),
    ANTHROPIC_API_KEY: z.string().optional(),
    LLM_MODEL: z.string().default('claude-sonnet-5-5'),
  })
  .superRefine((env, ctx) => {
    if (
      env.NODE_ENV === 'production' &&
      (env.JWT_SECRET.length < 32 || env.JWT_SECRET.startsWith('dev-only'))
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: 'Set a strong JWT_SECRET (32+ chars) in production',
      });
    }
    if (env.LLM_PROVIDER === 'anthropic' && !env.ANTHROPIC_API_KEY) {
      ctx.addIssue({
        code: 'custom',
        path: ['ANTHROPIC_API_KEY'],
        message: 'Required when LLM_PROVIDER=anthropic',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error(`Invalid environment: ${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}
