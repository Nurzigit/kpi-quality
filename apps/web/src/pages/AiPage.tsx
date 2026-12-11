import { useTranslation } from 'react-i18next';
import { AhpPanel } from '../features/ai/AhpPanel';
import { ForecastPanel } from '../features/ai/ForecastPanel';
import { GithubPanel } from '../features/ai/GithubPanel';
import { InterpretPanel } from '../features/ai/InterpretPanel';
import { useCalculatorState } from '../features/calculator/useCalculatorState';

export default function AiPage() {
  const { t } = useTranslation();
  const { project } = useCalculatorState();
  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-8 pb-16 sm:px-8">
      <h1 className="animate-rise text-3xl font-extrabold tracking-tight sm:text-[40px]">
        {t('ai.title')}
      </h1>
      <p className="mt-3 max-w-[760px] animate-rise text-[17px] leading-relaxed text-muted [animation-delay:.1s]">
        {t('ai.lead', { project })}
      </p>
      <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(100%,520px),1fr))] gap-5">
        <AhpPanel />
        <GithubPanel />
        <InterpretPanel />
        <ForecastPanel />
      </div>
    </div>
  );
}
