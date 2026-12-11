/** Четыре группы KPI метода (статья, раздел «Классификация KPI»). */
export const KPI_GROUPS = ['time', 'cost', 'quality', 'process'] as const;
export type KpiGroup = (typeof KPI_GROUPS)[number];

/** Направление улучшения: «больше — лучше» или «меньше — лучше». */
export type KpiDirection = 'higher' | 'lower';

export interface KpiDefinition {
  /** Стабильный идентификатор; подписи берутся из i18n по нему. */
  id: string;
  group: KpiGroup;
  direction: KpiDirection;
  unit: string;
  /** Границы шкалы нормализации. Значение за пределами обрезается. */
  min: number;
  max: number;
  /** Целевое значение по умолчанию (может переопределяться проектом). */
  target: number;
}

/** Фактические значения KPI проекта: id → значение. Отсутствующие KPI пропускаются. */
export type KpiValues = Readonly<Record<string, number | undefined>>;

/** Весовые коэффициенты групп. Нормируются к сумме 1 автоматически. */
export type GroupWeights = Readonly<Record<KpiGroup, number>>;

/** Весовые коэффициенты KPI внутри групп: id → вес (по умолчанию все равны). */
export type KpiWeights = Readonly<Record<string, number | undefined>>;

export type QualityLevel = 'high' | 'acceptable' | 'low';

export interface KpiScore {
  id: string;
  group: KpiGroup;
  value: number;
  normalized: number;
  weight: number;
}

export interface GroupScore {
  group: KpiGroup;
  /** Оценка группы Q_g ∈ [0, 1]; null — в группе нет ни одного значения. */
  score: number | null;
  /** Итоговый вес группы после перенормировки. */
  weight: number;
  kpis: KpiScore[];
}

export interface Assessment {
  /** Интегральный показатель качества Q ∈ [0, 1]. */
  q: number;
  level: QualityLevel;
  groups: GroupScore[];
  /** Группы с оценкой ниже порога «приемлемо», от худшей к лучшей. */
  weakZones: KpiGroup[];
  /** Доля KPI справочника, по которым есть данные. */
  coverage: number;
}
