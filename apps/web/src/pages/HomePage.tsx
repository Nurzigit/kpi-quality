import { KPI_CATALOG, KPI_GROUPS, LIFECYCLE_STAGES } from '@kpi/core';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useAuth } from '../auth/AuthProvider';
import { Bar } from '../components/Bar';
import { QRing } from '../components/QRing';
import { LevelBadge } from '../components/LevelBadge';
import { GROUP_STYLE } from '../lib/groups';
import { fmt2 } from '../lib/format';

type Item = { title: string; text: string };
type Approach = { title: string; plus: string; minus: string };

/** Пример из статьи: тестовый проект, Q = 0,79. */
const EXAMPLE = { time: 0.85, cost: 0.76, quality: 0.65, process: 0.9 } as const;

function SectionHead({
  id,
  eyebrow,
  title,
  color,
}: {
  id: string;
  eyebrow: string;
  title: string;
  color: string;
}) {
  return (
    <>
      <p id={id} className={`eyebrow scroll-mt-8 ${color}`}>
        {eyebrow}
      </p>
      <h2 className="mt-3.5 max-w-[820px] text-3xl leading-tight font-extrabold sm:text-[40px]">
        {title}
      </h2>
    </>
  );
}

export function HomePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const items = <T,>(key: string) => t(key, { returnObjects: true }) as T[];

  return (
    <>
      <section className="pt-12 pb-28">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-14 px-6 sm:px-8">
          <div className="min-w-0 flex-[999_1_520px]">
            <p className="animate-rise text-sm font-medium text-faint">{t('home.eyebrow')}</p>
            <h1 className="mt-6 animate-rise text-4xl leading-[1.08] font-extrabold tracking-tight [animation-delay:.12s] sm:text-[56px]">
              {t('home.titleStart')} <span className="text-accent">{t('home.titleAccent')}</span>
            </h1>
            <p className="mt-7 max-w-[600px] animate-rise text-lg leading-relaxed text-muted [animation-delay:.24s] sm:text-[19px]">
              {t('home.lead')}
            </p>
            <div className="mt-9 flex animate-rise flex-wrap gap-3 [animation-delay:.36s]">
              <Link to={user ? '/calculator' : '/auth'} className="btn-primary min-h-14 font-bold">
                {t(user ? 'home.ctaUser' : 'home.ctaGuest')}
              </Link>
              <a href="#method" className="btn-ghost min-h-14">
                {t('home.how')}
              </a>
            </div>
          </div>

          <figure className="m-0 flex-[1_1_380px] animate-rise rounded-[28px] border border-line bg-surface p-7 [animation-delay:.24s]">
            <figcaption className="text-[13px] font-medium text-muted">
              {t('home.example')}
            </figcaption>
            <div className="mt-4 flex items-center gap-5">
              <QRing q={0.79} />
              <div>
                <p className="font-display text-xl font-bold">{t('home.index')}</p>
                <div className="mt-2">
                  <LevelBadge level="acceptable" />
                </div>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-3.5">
              {KPI_GROUPS.map((g) => (
                <div key={g}>
                  <div className="flex justify-between text-sm">
                    <span>
                      {t(`groups.${g}`)}
                      {g === 'quality' && (
                        <span className="font-bold text-g-quality"> · {t('home.weakZone')}</span>
                      )}
                    </span>
                    <b>{fmt2(EXAMPLE[g])}</b>
                  </div>
                  <div className="mt-1.5">
                    <Bar value={EXAMPLE[g]} color={GROUP_STYLE[g].bg} />
                  </div>
                </div>
              ))}
            </div>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 pt-10 sm:px-8">
        <SectionHead
          id="problem"
          eyebrow={t('home.problem.eyebrow')}
          title={t('home.problem.title')}
          color="text-g-quality"
        />
        <div className="mt-11 grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
          {items<Item>('home.problem.items').map((it) => (
            <div key={it.title} className="card">
              <h3 className="text-lg">{it.title}</h3>
              <p className="mt-2.5 leading-relaxed text-muted">{it.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
          {items<Approach>('home.problem.approaches').map((a) => (
            <div key={a.title} className="border-t border-line pt-5">
              <b className="text-[17px]">{a.title}</b>
              <p className="mt-2 leading-relaxed text-muted">
                <span className="text-accent">+</span> {a.plus}
                <br />
                <span className="text-g-quality">−</span> {a.minus}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 pt-28 sm:px-8">
        <SectionHead
          id="method"
          eyebrow={t('home.method.eyebrow')}
          title={t('home.method.title')}
          color="text-accent"
        />
        <ol className="mt-11 grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-5">
          {items<Item>('home.method.steps').map((s, i) => (
            <li key={s.title} className={`card ${i === 3 ? 'border-accent' : ''}`}>
              <span className="font-display text-4xl font-extrabold text-line-strong">
                0{i + 1}
              </span>
              <h3 className="mt-2.5 text-lg">{s.title}</h3>
              {i === 3 ? (
                <p className="mt-2.5 font-display text-[22px] font-bold text-accent">
                  Q = Σ W<sub>g</sub>·Q<sub>g</sub>
                </p>
              ) : (
                <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
              )}
            </li>
          ))}
        </ol>
        <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {KPI_GROUPS.map((g) => (
            <div key={g} className="card">
              <h3 className="flex items-center gap-2.5 text-lg">
                <span aria-hidden="true" className={`size-2.5 rounded-full ${GROUP_STYLE[g].bg}`} />
                {t(`groups.${g}`)}
              </h3>
              <ul className="mt-3.5 list-disc pl-5 leading-loose text-muted">
                {KPI_CATALOG.filter((k) => k.group === g).map((k) => (
                  <li key={k.id}>{t(`kpi.${k.id}`)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 pt-28 sm:px-8">
        <SectionHead
          id="lifecycle"
          eyebrow={t('home.lifecycle.eyebrow')}
          title={t('home.lifecycle.title')}
          color="text-g-time"
        />
        <ol className="mt-11 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3.5">
          {LIFECYCLE_STAGES.map((s, i) => (
            <li key={s.id} className="card rounded-[20px] p-5">
              <span className="text-[13px] font-bold text-faint uppercase">
                {t('home.lifecycle.stage', { n: i + 1 })}
              </span>
              <b className="mt-1.5 block">{t(`lifecycle.${s.id}`)}</b>
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-semibold text-muted">
                {s.focus.map((g) => (
                  <span key={g} className="rounded-full border border-line-strong px-2.5 py-1">
                    {t(`groups.${g}`)}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-[1240px] px-6 pt-28 sm:px-8">
        <SectionHead
          id="ai"
          eyebrow={t('home.ai.eyebrow')}
          title={t('home.ai.title')}
          color="text-g-process"
        />
        <div className="mt-11 grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
          {items<Item>('home.ai.items').map((it) => (
            <div key={it.title} className="card">
              <h3 className="text-lg">{it.title}</h3>
              <p className="mt-2.5 leading-relaxed text-muted">{it.text}</p>
            </div>
          ))}
        </div>
      </section>

      {!user && (
        <section className="mx-auto max-w-[1240px] px-6 pt-28 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[32px] border border-line bg-surface px-8 py-14 sm:px-12">
            <div className="flex-[1_1_460px]">
              <h2 className="text-3xl leading-tight font-extrabold sm:text-4xl">
                {t('home.cta.title')}
              </h2>
              <p className="mt-3 text-[17px] text-muted">{t('home.cta.text')}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/auth?mode=register" className="btn-primary min-h-14 font-bold">
                {t('home.cta.register')}
              </Link>
              <Link to="/auth" className="btn-ghost min-h-14">
                {t('home.cta.login')}
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
