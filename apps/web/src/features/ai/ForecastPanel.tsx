import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { api, ApiError } from '../../lib/api';
import { fmt2 } from '../../lib/format';
import { useCalculatorState } from '../calculator/useCalculatorState';

interface ForecastResponse {
  history: { q: number; date: string }[];
  projected: number[];
  stepsUntilThreshold: number | null;
  risk: 'low' | 'medium' | 'high';
}

const W = 480;
const H = 220;
const X0 = 40;
const Y = (q: number) => 180 - ((Math.max(0.3, Math.min(1, q)) - 0.3) / 0.7) * 160;

export function ForecastPanel() {
  const { t } = useTranslation();
  const { project } = useCalculatorState();
  const q = useQuery({
    queryKey: ['forecast', project],
    queryFn: () =>
      api<ForecastResponse>(`/ai/forecast?project=${encodeURIComponent(project)}&horizon=6`),
    retry: false,
  });
  const notEnough = q.error instanceof ApiError && q.error.status === 422;
  const d = q.data;

  let chart = null;
  if (d) {
    const all = [...d.history.map((h) => h.q), ...d.projected];
    const step = (W - X0 - 20) / Math.max(1, all.length - 1);
    const pt = (v: number, i: number) => `${X0 + i * step},${Y(v)}`;
    const nowI = d.history.length - 1;
    const hist = d.history.map((h, i) => pt(h.q, i)).join(' ');
    const proj = [d.history[nowI]!.q, ...d.projected].map((v, i) => pt(v, nowI + i)).join(' ');
    const label = `${t('ai.forecast.chart')}: ${all.map(fmt2).join('; ')}`;
    chart = (
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 h-auto w-full" role="img" aria-label={label}>
        <line x1={X0} y1="20" x2={X0} y2="180" stroke="var(--color-line)" />
        <line x1={X0} y1="180" x2={W - 10} y2="180" stroke="var(--color-line)" />
        <line
          x1={X0}
          y1={Y(0.65)}
          x2={W - 10}
          y2={Y(0.65)}
          stroke="var(--color-g-quality)"
          strokeDasharray="4 6"
        />
        <text
          x={W - 14}
          y={Y(0.65) - 8}
          textAnchor="end"
          fontSize="12"
          fill="var(--color-g-quality)"
        >
          {t('ai.forecast.threshold')}
        </text>
        <text x={X0 - 8} y="24" textAnchor="end" fontSize="11" fill="var(--color-faint)">
          1,0
        </text>
        <text x={X0 - 8} y="184" textAnchor="end" fontSize="11" fill="var(--color-faint)">
          0,3
        </text>
        <polyline
          points={proj}
          fill="none"
          stroke="var(--color-g-process)"
          strokeWidth="3"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        <polyline
          points={hist}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={X0 + nowI * step} cy={Y(d.history[nowI]!.q)} r="6" fill="var(--color-accent)" />
        <text
          x={X0 + nowI * step}
          y="204"
          textAnchor="middle"
          fontSize="11"
          fill="var(--color-faint)"
        >
          {t('ai.forecast.now')}
        </text>
      </svg>
    );
  }

  return (
    <section
      className="card animate-rise hover:translate-y-0 [animation-delay:.2s]"
      aria-labelledby="fc-title"
    >
      <p className="eyebrow text-[13px] text-g-process">{t('ai.forecast.eyebrow')}</p>
      <h2 id="fc-title" className="mt-2 text-xl">
        {t('ai.forecast.title')}
      </h2>
      {notEnough && <p className="mt-4 text-muted">{t('ai.forecast.need', { project })}</p>}
      {chart}
      {d && (
        <div className="mt-3 rounded-2xl bg-bg px-4 py-3.5 text-[15px] leading-relaxed">
          {d.stepsUntilThreshold === 0
            ? t('ai.forecast.already')
            : d.stepsUntilThreshold
              ? t('ai.forecast.below', { n: d.stepsUntilThreshold })
              : t('ai.forecast.safe')}{' '}
          <b>{t('ai.forecast.risk', { risk: t(`ai.forecast.risks.${d.risk}`) })}</b>
        </div>
      )}
    </section>
  );
}
