import type { KpiDefinition, KpiGroup } from './types.js';

/**
 * Базовый справочник KPI по четырём группам из статьи.
 * Границы шкал — разумные значения по умолчанию; проект может задать свои.
 */
export const KPI_CATALOG: readonly KpiDefinition[] = [
  // Временные
  {
    id: 'onTimeTasks',
    group: 'time',
    direction: 'higher',
    unit: '%',
    min: 0,
    max: 100,
    target: 90,
  },
  {
    id: 'scheduleDeviation',
    group: 'time',
    direction: 'lower',
    unit: '%',
    min: 0,
    max: 50,
    target: 10,
  },
  {
    id: 'releaseCycle',
    group: 'time',
    direction: 'lower',
    unit: 'days',
    min: 1,
    max: 60,
    target: 14,
  },
  // Стоимостные
  {
    id: 'budgetDeviation',
    group: 'cost',
    direction: 'lower',
    unit: '%',
    min: 0,
    max: 50,
    target: 5,
  },
  {
    id: 'defectFixCost',
    group: 'cost',
    direction: 'lower',
    unit: 'hours',
    min: 0,
    max: 40,
    target: 4,
  },
  {
    id: 'resourceOverrun',
    group: 'cost',
    direction: 'lower',
    unit: 'ratio',
    min: 1,
    max: 2,
    target: 1.05,
  },
  // Качественные
  {
    id: 'defectDensity',
    group: 'quality',
    direction: 'lower',
    unit: 'perKloc',
    min: 0,
    max: 10,
    target: 1,
  },
  {
    id: 'testCoverage',
    group: 'quality',
    direction: 'higher',
    unit: '%',
    min: 0,
    max: 100,
    target: 80,
  },
  {
    id: 'criticalBugsPerRelease',
    group: 'quality',
    direction: 'lower',
    unit: 'count',
    min: 0,
    max: 10,
    target: 0,
  },
  {
    id: 'userSatisfaction',
    group: 'quality',
    direction: 'higher',
    unit: '%',
    min: 0,
    max: 100,
    target: 85,
  },
  // Процессные
  {
    id: 'automatedTestShare',
    group: 'process',
    direction: 'higher',
    unit: '%',
    min: 0,
    max: 100,
    target: 70,
  },
  {
    id: 'taskLeadTime',
    group: 'process',
    direction: 'lower',
    unit: 'days',
    min: 0,
    max: 30,
    target: 3,
  },
  {
    id: 'codeReviewCompliance',
    group: 'process',
    direction: 'higher',
    unit: '%',
    min: 0,
    max: 100,
    target: 95,
  },
  {
    id: 'integrationFrequency',
    group: 'process',
    direction: 'higher',
    unit: 'perWeek',
    min: 0,
    max: 50,
    target: 20,
  },
];

/** Этапы жизненного цикла и группы KPI, наиболее значимые на каждом (статья, раздел «Связь KPI с ЖЦ»). */
export const LIFECYCLE_STAGES = [
  { id: 'initiation', focus: ['time', 'cost'] },
  { id: 'planning', focus: ['time', 'cost'] },
  { id: 'development', focus: ['quality', 'process'] },
  { id: 'testing', focus: ['quality', 'process'] },
  { id: 'deployment', focus: ['quality'] },
  { id: 'maintenance', focus: ['quality'] },
] as const satisfies readonly { id: string; focus: readonly KpiGroup[] }[];

export const getKpi = (id: string, catalog: readonly KpiDefinition[] = KPI_CATALOG) =>
  catalog.find((k) => k.id === id);
