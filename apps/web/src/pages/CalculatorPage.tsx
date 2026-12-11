import { assess, KPI_CATALOG, KPI_GROUPS, type KpiGroup } from '@kpi/core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Bar } from '../components/Bar';
import { LevelBadge } from '../components/LevelBadge';
import { DEFAULT_VALUES, DEFAULT_WEIGHTS, stepFor } from '../features/calculator/defaults';
import { useCalculatorState } from '../features/calculator/useCalculatorState';
import { api } from '../lib/api';
import { fmt2, pct } from '../lib/format';
import { GROUP_STYLE } from '../lib/groups';

interface SavedAssessment {
  _id: string;
  projectName: string;
  q: number;
  level: 'high' | 'acceptable' | 'low';
  createdAt: string;
}

export default function CalculatorPage() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { values, setValues, groupWeights, setGroupWeights, project, setProject } =
    useCalculatorState();
  const [savedOk, setSavedOk] = useState(false);

  const result = useMemo(() => assess(values, { groupWeights }), [values, groupWeights]);
  const totalW = KPI_GROUPS.reduce((s, g) => s + groupWeights[g], 0) || 1;

  const historyQ = useQuery({
    queryKey: ['assessments'],
    queryFn: () => api<SavedAssessment[]>('/assessments?limit=8'),
  });
  const save = useMutation({
    mutationFn: () =>
      api('/assessments', { method: 'POST', json: { projectName: project, values, groupWeights } }),
    onSuccess: () => {
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 2500);
      void qc.invalidateQueries({ queryKey: ['assessments'] });
      void qc.invalidateQueries({ queryKey: ['forecast'] });
    },
  });

  const unit = (u: string) => t(`units.${u}`);
  const weakText = result.weakZones.length
    ? t('calc.weak', {
        zones: result.weakZones
          .map(
            (g) =>
              `${t(`groups.${g}`).toLowerCase()} (${fmt2(result.groups.find((x) => x.group === g)!.score!)})`,
          )
          .join(', '),
      })
    : t('calc.allGood');

  const setWeight = (g: KpiGroup, v: number) => setGroupWeights({ ...groupWeights, [g]: v / 10 });

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-8 pb-16 sm:px-8">
      <h1 className="animate-rise text-3xl font-extrabold tracking-tight sm:text-[40px]">
        {t('calc.title')}
      </h1>
      <p className="mt-3 max-w-[720px] animate-rise text-[17px] leading-relaxed text-muted [animation-delay:.1s]">
        {t('calc.lead')}
      </p>

      <div className="mt-8 flex flex-wrap items-start gap-6">
        <div className="grid min-w-0 flex-[999_1_560px] grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
          {result.groups.map(({ group, score }) => (
            <section key={group} className="card animate-rise" aria-labelledby={`g-${group}`}>
              <div className="flex items-baseline justify-between">
                <h2 id={`g-${group}`} className={`text-[17px] ${GROUP_STYLE[group].text}`}>
                  {t(`groups.${group}`)}
                </h2>
                <b className="font-display text-xl">{score === null ? '—' : fmt2(score)}</b>
              </div>
              <div className="mt-4 flex flex-col gap-3.5">
                {KPI_CATALOG.filter((k) => k.group === group).map((k) => {
                  const v = values[k.id] ?? DEFAULT_VALUES[k.id]!;
                  return (
                    <label key={k.id} className="block text-sm">
                      <span className="flex justify-between gap-2">
                        <span className="text-muted">{t(`kpi.${k.id}`)}</span>
                        <b>
                          {String(v).replace('.', ',')}
                          {unit(k.unit)}
                        </b>
                      </span>
                      <input
                        type="range"
                        className="mt-1 h-7 w-full"
                        min={k.min}
                        max={k.max}
                        step={stepFor(k.min, k.max)}
                        value={v}
                        onChange={(e) => setValues({ ...values, [k.id]: Number(e.target.value) })}
                      />
                    </label>
                  );
                })}
              </div>
              <label className="mt-4 block border-t border-dashed border-line-strong pt-3.5 text-[13px] text-muted">
                <span className="flex justify-between">
                  <span>{t('calc.groupWeight')}</span>
                  <b className="text-ink">{pct(groupWeights[group] / totalW)}</b>
                </span>
                <input
                  type="range"
                  className="mt-1 h-7 w-full"
                  min={0}
                  max={10}
                  step={1}
                  value={Math.round(groupWeights[group] * 10)}
                  onChange={(e) => setWeight(group, Number(e.target.value))}
                />
              </label>
            </section>
          ))}
        </div>

        <aside className="sticky top-6 flex-[1_1_340px] animate-rise rounded-[28px] border border-line bg-surface p-7">
          <p className="text-[13px] font-medium text-muted">{t('calc.qLabel')}</p>
          <div className="mt-1 flex items-baseline gap-3">
            <span
              className="font-display text-7xl font-extrabold tracking-tight"
              aria-live="polite"
            >
              {fmt2(result.q)}
            </span>
            <LevelBadge level={result.level} />
          </div>
          <div className="mt-2">
            <Bar value={result.q} color="bg-accent" />
          </div>
          <div className="mt-1.5 flex justify-between text-xs text-muted">
            {(t('calc.scale', { returnObjects: true }) as string[]).map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-3">
            {result.groups.map(({ group, score }) => (
              <div key={group}>
                <div className="flex justify-between text-sm">
                  <span>{t(`groups.${group}`)}</span>
                  <b>{score === null ? '—' : fmt2(score)}</b>
                </div>
                <div className="mt-1.5">
                  <Bar value={score ?? 0} color={GROUP_STYLE[group].bg} height="h-2" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-[18px] bg-bg p-4.5">
            <h3 className="flex justify-between gap-2 text-[15px]">
              {t('calc.interpretation')}
              <Link
                to="/ai"
                className="font-sans text-[13px] font-semibold text-accent hover:text-accent-hover"
              >
                {t('calc.moreAi')}
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{weakText}</p>
          </div>

          <label className="mt-5 flex flex-col gap-2 text-sm font-semibold">
            {t('calc.project')}
            <input
              className="field"
              value={project}
              maxLength={120}
              onChange={(e) => setProject(e.target.value)}
            />
          </label>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              className="btn-primary flex-[1_1_140px]"
              disabled={save.isPending || !project.trim()}
              onClick={() => save.mutate()}
            >
              {savedOk ? t('calc.saved') : t('calc.save')}
            </button>
            <Link to="/ai" className="btn-ghost flex-[1_1_140px]">
              {t('calc.ahp')}
            </Link>
          </div>
          <button
            type="button"
            className="mt-3 min-h-11 text-sm text-faint hover:text-ink"
            onClick={() => {
              setValues(DEFAULT_VALUES);
              setGroupWeights(DEFAULT_WEIGHTS);
            }}
          >
            {t('calc.reset')}
          </button>
        </aside>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold">{t('calc.history')}</h2>
        {historyQ.data?.length ? (
          <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
            {historyQ.data.map((a) => (
              <li
                key={a._id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3"
              >
                <span className="min-w-0">
                  <b className="block truncate">{a.projectName}</b>
                  <span className="text-xs text-faint">
                    {new Date(a.createdAt).toLocaleString('ru-RU', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </span>
                </span>
                <b className="font-display text-lg">{fmt2(a.q)}</b>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted">{t('calc.empty')}</p>
        )}
      </section>
    </div>
  );
}
