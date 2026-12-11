import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../lib/api';
import { fmt2 } from '../../lib/format';
import { useCalculatorState } from '../calculator/useCalculatorState';

interface InterpretResponse {
  text: string;
  source: 'rules' | 'llm';
  assessment: { q: number };
}

export function InterpretPanel() {
  const { t } = useTranslation();
  const { values, groupWeights } = useCalculatorState();
  const [question, setQuestion] = useState('');
  const run = useMutation({
    mutationFn: (q?: string) =>
      api<InterpretResponse>('/ai/interpret', {
        method: 'POST',
        json: { values, groupWeights, question: q || undefined },
      }),
  });

  const onAsk = (e: FormEvent) => {
    e.preventDefault();
    run.mutate(question.trim());
  };

  return (
    <section
      className="card animate-rise hover:translate-y-0 [animation-delay:.1s]"
      aria-labelledby="ai-title"
    >
      <p className="eyebrow text-[13px] text-g-quality">{t('ai.interpret.eyebrow')}</p>
      <h2 id="ai-title" className="mt-2 text-xl">
        {t('ai.interpret.title')}
        {run.data && <> = {fmt2(run.data.assessment.q)}</>}
      </h2>
      {run.data ? (
        <div className="mt-4 rounded-[18px] bg-bg p-4.5" aria-live="polite">
          <p className="text-[13px] font-semibold text-faint">
            {t(run.data.source === 'llm' ? 'ai.interpret.llm' : 'ai.interpret.rules')}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-line text-[#e6e2fa]">
            {run.data.text}
          </p>
        </div>
      ) : (
        <button
          type="button"
          className="btn-primary mt-4 font-bold"
          disabled={run.isPending}
          onClick={() => run.mutate(undefined)}
        >
          {t('ai.interpret.run')}
        </button>
      )}
      <form className="mt-4 flex flex-wrap gap-2.5" onSubmit={onAsk}>
        <label className="min-w-0 flex-[1_1_260px]">
          <span className="sr-only">{t('ai.interpret.ask')}</span>
          <input
            className="field"
            value={question}
            maxLength={500}
            placeholder={t('ai.interpret.ask')}
            onChange={(e) => setQuestion(e.target.value)}
          />
        </label>
        <button
          type="submit"
          className="btn-ghost min-h-12 text-sm"
          disabled={run.isPending || !question.trim()}
        >
          {t('ai.interpret.askBtn')}
        </button>
      </form>
    </section>
  );
}
