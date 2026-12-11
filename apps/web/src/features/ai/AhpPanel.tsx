import { ahpGroupWeights, KPI_GROUPS, saatyFromSlider, type KpiGroup } from '@kpi/core';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fmt2, pct } from '../../lib/format';
import { GROUP_STYLE } from '../../lib/groups';
import { useCalculatorState } from '../calculator/useCalculatorState';

const PAIRS: [KpiGroup, KpiGroup][] = KPI_GROUPS.flatMap((a, i) =>
  KPI_GROUPS.slice(i + 1).map((b) => [a, b] as [KpiGroup, KpiGroup]),
);

export function AhpPanel() {
  const { t } = useTranslation();
  const { setGroupWeights } = useCalculatorState();
  const [sliders, setSliders] = useState<Record<string, number>>({});
  const [applied, setApplied] = useState(false);

  const result = useMemo(
    () =>
      ahpGroupWeights(
        PAIRS.map(([a, b]) => ({ a, b, value: saatyFromSlider(sliders[`${a}-${b}`] ?? 0) })),
      ),
    [sliders],
  );

  return (
    <section className="card animate-rise hover:translate-y-0" aria-labelledby="ahp-title">
      <p className="eyebrow text-[13px] text-accent">{t('ai.ahp.eyebrow')}</p>
      <h2 id="ahp-title" className="mt-2 text-xl">
        {t('ai.ahp.title')}
      </h2>
      <p className="mt-2 text-sm text-muted">{t('ai.ahp.text')}</p>
      <div className="mt-4 flex flex-col gap-2.5">
        {PAIRS.map(([a, b]) => {
          const key = `${a}-${b}`;
          const v = sliders[key] ?? 0;
          return (
            <div
              key={key}
              className="grid grid-cols-[minmax(0,110px)_minmax(0,1fr)_minmax(0,110px)] items-center gap-3 text-[13px] font-semibold"
            >
              <span className={`text-right ${v > 0 ? 'text-ink' : 'text-faint'}`}>
                {t(`groups.${a}`)}
              </span>
              <input
                type="range"
                className="h-7 w-full"
                min={-8}
                max={8}
                step={1}
                value={-v}
                aria-label={t('ai.ahp.vs', { a: t(`groups.${a}`), b: t(`groups.${b}`) })}
                onChange={(e) => {
                  setApplied(false);
                  setSliders({ ...sliders, [key]: -Number(e.target.value) });
                }}
              />
              <span className={v < 0 ? 'text-ink' : 'text-faint'}>{t(`groups.${b}`)}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {KPI_GROUPS.map((g) => (
          <div key={g} className="rounded-2xl bg-bg p-3">
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <span aria-hidden="true" className={`size-2 rounded-full ${GROUP_STYLE[g].bg}`} />
              {t(`groups.${g}`)}
            </div>
            <b className="mt-1 block font-display text-xl">{pct(result.groupWeights[g])}</b>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted">
          {t('ai.ahp.cr')}{' '}
          <b className={result.consistent ? 'text-accent' : 'text-g-quality'}>{fmt2(result.cr)}</b>{' '}
          {t(result.consistent ? 'ai.ahp.ok' : 'ai.ahp.bad')}
        </span>
        <button
          type="button"
          className="btn-primary text-sm font-bold"
          disabled={!result.consistent}
          onClick={() => {
            setGroupWeights(result.groupWeights);
            setApplied(true);
          }}
        >
          {applied ? t('ai.ahp.applied') : t('ai.ahp.apply')}
        </button>
      </div>
    </section>
  );
}
