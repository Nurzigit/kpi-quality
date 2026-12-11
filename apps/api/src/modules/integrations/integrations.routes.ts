import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../../middleware/errors.js';
import { GithubError, importGithubMetrics, type Fetch } from './github.service.js';

const importSchema = z.object({
  repo: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_.-]{1,100}\/[A-Za-z0-9_.-]{1,100}$/, 'Expected owner/repo'),
});

export function integrationsRouter(opts: { githubToken?: string; fetchImpl?: Fetch }) {
  return Router().post('/github/import', async (req, res) => {
    const { repo } = importSchema.parse(req.body);
    try {
      res.json(
        await importGithubMetrics(repo, { token: opts.githubToken, fetchImpl: opts.fetchImpl }),
      );
    } catch (err) {
      if (err instanceof GithubError) throw new HttpError(err.status, err.message);
      throw err;
    }
  });
}
