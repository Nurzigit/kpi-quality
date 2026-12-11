import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { api, ApiError } from '../../lib/api';
import { useCalculatorState } from '../calculator/useCalculatorState';

interface GithubMetrics {
  repo: string;
  periodDays: number;
  values: Partial<Record<'integrationFrequency' | 'codeReviewCompliance' | 'taskLeadTime', number>>;
  counts: { commits: number; mergedPulls: number; reviewedPulls: number; closedIssues: number };
}
const FIELDS = ['integrationFrequency', 'codeReviewCompliance', 'taskLeadTime'] as const;
const UNITS = { integrationFrequency: '', codeReviewCompliance: '%', taskLeadTime: ' дн.' };

export function GithubPanel() {
  const { t } = useTranslation();
  const { values, setValues } = useCalculatorState();
  const [repo, setRepo] = useState('');
  const [applied, setApplied] = useState(false);
  const run = useMutation({
    mutationFn: (r: string) =>
      api<GithubMetrics>('/integrations/github/import', { method: 'POST', json: { repo: r } }),
    onSuccess: () => setApplied(false),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run.mutate(repo.trim());
  };
  const data = run.data;

  return (
    <section
      className="card animate-rise hover:translate-y-0 [animation-delay:.1s]"
      aria-labelledby="gh-title"
    >
      <p className="eyebrow text-[13px] text-g-time">{t('ai.github.eyebrow')}</p>
      <h2 id="gh-title" className="mt-2 text-xl">
        {t('ai.github.title')}
      </h2>
      <form className="mt-4 flex flex-wrap items-end gap-2.5" onSubmit={onSubmit}>
        <label className="flex min-w-0 flex-[1_1_240px] flex-col gap-1.5 text-[13px] text-muted">
          {t('ai.github.repo')}
          <input
            className="field"
            value={repo}
            onChange={(e) => setRepo(e.target.value)}
            placeholder="owner/repo"
            pattern="[A-Za-z0-9_.\-]+/[A-Za-z0-9_.\-]+"
            required
          />
        </label>
        <button type="submit" className="btn-ghost min-h-12 text-sm" disabled={run.isPending}>
          {run.isPending ? t('ai.github.loading') : t('ai.github.import')}
        </button>
      </form>
      {run.error && (
        <p role="alert" className="mt-3 text-sm text-g-quality">
          {run.error instanceof ApiError && [403, 404, 429].includes(run.error.status)
            ? t(`ai.github.errors.${run.error.status}`)
            : run.error.message}
        </p>
      )}
      {data && (
        <>
          <p className="mt-4 text-[13px] text-faint">
            {t('ai.github.result', { days: data.periodDays })}
          </p>
          <ul className="mt-2">
            {FIELDS.map((f) => (
              <li key={f} className="flex justify-between border-t border-line py-2.5 text-[15px]">
                <span>{t(`kpi.${f}`)}</span>
                <b>
                  {data.values[f] !== undefined
                    ? `${String(data.values[f]).replace('.', ',')}${UNITS[f]}`
                    : t('ai.github.none')}
                </b>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[13px] text-faint">
            {t('ai.github.counts', {
              commits: data.counts.commits,
              pulls: data.counts.mergedPulls,
              issues: data.counts.closedIssues,
            })}
          </p>
          <button
            type="button"
            className="btn-primary mt-4 text-sm font-bold"
            onClick={() => {
              const clean = Object.fromEntries(
                Object.entries(data.values).filter(([, v]) => v !== undefined),
              );
              setValues({ ...values, ...clean });
              setApplied(true);
            }}
          >
            {applied ? t('ai.github.applied') : t('ai.github.apply')}
          </button>
        </>
      )}
    </section>
  );
}
