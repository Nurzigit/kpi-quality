import { KPI_GROUPS } from '@kpi/core';
import { useTranslation } from 'react-i18next';

const STEPS = ['kpi', 'normalize', 'weights', 'q'] as const;

export function HomePage() {
  const { t } = useTranslation();
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-50 to-white" />
      <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">
          {t('home.eyebrow')}
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-6xl">
          {t('home.title')}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-slate-600">{t('home.lead')}</p>
        <button
          type="button"
          disabled
          className="mt-10 rounded-xl bg-brand-700 px-6 py-3 font-semibold text-white opacity-60"
        >
          {t('home.cta')} · {t('home.soon')}
        </button>

        <ol className="mt-20 grid gap-4 sm:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-sm font-bold text-brand-600">0{i + 1}</span>
              <p className="mt-2 font-medium">{t(`home.steps.${step}`)}</p>
            </li>
          ))}
        </ol>

        <ul className="mt-6 flex flex-wrap gap-2">
          {KPI_GROUPS.map((g) => (
            <li key={g} className="rounded-full bg-brand-100 px-3 py-1 text-sm text-brand-900">
              {t(`groups.${g}`)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
