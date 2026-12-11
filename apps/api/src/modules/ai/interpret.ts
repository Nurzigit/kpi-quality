import type { Insights, KpiGroup } from '@kpi/core';

export const GROUP_RU: Record<KpiGroup, string> = {
  time: 'временные',
  cost: 'стоимостные',
  quality: 'качественные',
  process: 'процессные',
};

export const KPI_RU: Record<string, string> = {
  onTimeTasks: 'доля задач, выполненных в срок',
  scheduleDeviation: 'отклонение от плановых сроков',
  releaseCycle: 'длительность релизного цикла',
  budgetDeviation: 'отклонение от бюджета',
  defectFixCost: 'стоимость исправления дефекта',
  resourceOverrun: 'коэффициент перерасхода ресурсов',
  defectDensity: 'плотность дефектов',
  testCoverage: 'покрытие кода тестами',
  criticalBugsPerRelease: 'критические ошибки на релиз',
  userSatisfaction: 'удовлетворённость пользователей',
  automatedTestShare: 'доля автоматизированного тестирования',
  taskLeadTime: 'время обработки задачи',
  codeReviewCompliance: 'выполнение регламента код-ревью',
  integrationFrequency: 'частота интеграций',
};

const LEVEL_RU = { high: 'высокий', acceptable: 'приемлемый', low: 'низкий' } as const;
const fmt = (x: number) => x.toFixed(2).replace('.', ',');

/** Текст по правилам: работает без LLM и служит запасным вариантом при её недоступности. */
export function ruleBasedText(i: Insights): string {
  const lines = [`Интегральный показатель Q = ${fmt(i.q)}, уровень качества ${LEVEL_RU[i.level]}.`];
  if (i.weakZones.length)
    lines.push(`Слабые зоны: ${i.weakZones.map((g) => GROUP_RU[g]).join(', ')} KPI.`);
  else lines.push('Все группы KPI выше порога 0,65.');
  if (i.strongest) lines.push(`Сильнее всего ${GROUP_RU[i.strongest]} показатели.`);
  i.priorities.forEach((p, n) =>
    lines.push(
      `${n + 1}. Довести «${KPI_RU[p.kpiId] ?? p.kpiId}» с ${p.value} до ${p.target}: это даст около +${fmt(p.qGain)} к Q.`,
    ),
  );
  return lines.join('\n');
}

export const SYSTEM_PROMPT =
  'Ты аналитик качества программных проектов. Метод: KPI четырёх групп (временные, стоимостные, качественные, процессные) нормализуются к 0–1, взвешиваются и дают интегральный показатель Q. Пороги: ≥0,85 высокий, ≥0,65 приемлемый. Отвечай по-русски, кратко (до 150 слов), конкретно, без выдуманных фактов: опирайся только на переданные данные.';

export function llmPrompt(i: Insights, question?: string) {
  return [
    `Данные оценки (JSON): ${JSON.stringify(i)}`,
    `Названия KPI: ${JSON.stringify(KPI_RU)}`,
    question
      ? `Вопрос пользователя: ${question}`
      : 'Объясни результат простым языком: что слабое, что сильное и 2–3 конкретных шага для роста Q.',
  ].join('\n\n');
}
