/**
 * Автосбор процессных KPI из GitHub REST API за последние 30 дней:
 * частота интеграций, доля PR с ревью, медианное время закрытия задач.
 */
export type Fetch = typeof fetch;

export interface GithubMetrics {
  repo: string;
  periodDays: number;
  values: { integrationFrequency?: number; codeReviewCompliance?: number; taskLeadTime?: number };
  counts: { commits: number; mergedPulls: number; reviewedPulls: number; closedIssues: number };
}

const DAY = 86_400_000;
const median = (xs: number[]) => {
  if (!xs.length) return undefined;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
const round1 = (x: number) => Math.round(x * 10) / 10;

export class GithubError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function importGithubMetrics(
  repo: string,
  opts: { token?: string; fetchImpl?: Fetch; now?: Date; periodDays?: number } = {},
): Promise<GithubMetrics> {
  const f = opts.fetchImpl ?? fetch;
  const periodDays = opts.periodDays ?? 30;
  const since = new Date((opts.now ?? new Date()).getTime() - periodDays * DAY);
  const headers: Record<string, string> = {
    accept: 'application/vnd.github+json',
    'x-github-api-version': '2022-11-28',
    'user-agent': 'kpi-quality',
  };
  if (opts.token) headers.authorization = `Bearer ${opts.token}`;

  const get = async <T>(path: string): Promise<T> => {
    const res = await f(`https://api.github.com/repos/${repo}${path}`, {
      headers,
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 404) throw new GithubError(404, 'Repository not found or not accessible');
    const limited =
      res.status === 429 ||
      (res.status === 403 && res.headers.get('x-ratelimit-remaining') === '0');
    if (limited) {
      const reset = Number(res.headers.get('x-ratelimit-reset'));
      const when = reset ? ` until ${new Date(reset * 1000).toISOString()}` : '';
      throw new GithubError(429, `GitHub API rate limit exceeded${when}`);
    }
    if (res.status === 403) throw new GithubError(403, 'GitHub API access denied');
    if (!res.ok) throw new GithubError(502, `GitHub API error ${res.status}`);
    return (await res.json()) as T;
  };

  const sinceIso = since.toISOString();
  const commits = await get<unknown[]>(`/commits?since=${sinceIso}&per_page=100`);

  const pulls = (
    await get<{ number: number; merged_at: string | null; closed_at: string | null }[]>(
      `/pulls?state=closed&sort=updated&direction=desc&per_page=50`,
    )
  ).filter((p) => p.merged_at && new Date(p.merged_at) >= since);
  // Без токена лимит GitHub всего 60 запросов в час: проверяем меньше PR.
  const sample = pulls.slice(0, opts.token ? 20 : 5);
  const reviewed = (
    await Promise.all(sample.map((p) => get<unknown[]>(`/pulls/${p.number}/reviews?per_page=1`)))
  ).filter((r) => r.length > 0).length;

  const issues = (
    await get<{ created_at: string; closed_at: string | null; pull_request?: unknown }[]>(
      `/issues?state=closed&since=${sinceIso}&per_page=100`,
    )
  ).filter((i) => !i.pull_request && i.closed_at && new Date(i.closed_at) >= since);
  const leadDays = median(
    issues.map((i) => (new Date(i.closed_at!).getTime() - new Date(i.created_at).getTime()) / DAY),
  );

  return {
    repo,
    periodDays,
    values: {
      integrationFrequency: round1((commits.length / periodDays) * 7),
      ...(sample.length
        ? { codeReviewCompliance: Math.round((reviewed / sample.length) * 100) }
        : {}),
      ...(leadDays !== undefined ? { taskLeadTime: round1(leadDays) } : {}),
    },
    counts: {
      commits: commits.length,
      mergedPulls: pulls.length,
      reviewedPulls: reviewed,
      closedIssues: issues.length,
    },
  };
}
