import type { KpiGroup } from '@kpi/core';

/** Цвет группы KPI: класс Tailwind и hex для SVG. */
export const GROUP_STYLE: Record<KpiGroup, { bg: string; text: string; hex: string }> = {
  time: { bg: 'bg-g-time', text: 'text-g-time', hex: '#4cc9f0' },
  cost: { bg: 'bg-g-cost', text: 'text-g-cost', hex: '#c6f432' },
  quality: { bg: 'bg-g-quality', text: 'text-g-quality', hex: '#ff5fa2' },
  process: { bg: 'bg-g-process', text: 'text-g-process', hex: '#a78bfa' },
};
