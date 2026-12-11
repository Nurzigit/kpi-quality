import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../../middleware/errors.js';
import {
  GithubError,
  importGithubMetrics,
  type Fetch,
  type GithubMetrics,
} from './github.service.js';

const CACHE_TTL = 10 * 60_000;

const importSchema = z.object({
  repo: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_.-]{1,100}\/[A-Za-z0-9_.-]{1,100}$/, 'Expected owner/repo'),
});

export function integrationsRouter(opts: { githubToken?: string; fetchImpl?: Fetch }) {
  // Кэш на 10 минут: повторный импорт того же репозитория не тратит лимит GitHub.
  const cache = new Map<string, { at: number; data: GithubMetrics }>();
  return Router().post('/github/import', async (req, res) => {
    const { repo } = importSchema.parse(req.body);
    const key = repo.toLowerCase();
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_TTL) return void res.json(hit.data);
    try {
      const data = await importGithubMetrics(repo, {
        token: opts.githubToken,
        fetchImpl: opts.fetchImpl,
      });
      if (cache.size > 200) cache.clear();
      cache.set(key, { at: Date.now(), data });
      res.json(data);
    } catch (err) {
      if (err instanceof GithubError) throw new HttpError(err.status, err.message);
      throw err;
    }
  });
}
