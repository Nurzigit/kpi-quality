import type { QualityLevel } from '@kpi/core';
import { useTranslation } from 'react-i18next';

const STYLE: Record<QualityLevel, string> = {
  high: 'bg-accent text-bg',
  acceptable: 'bg-warn text-[#3b2a00]',
  low: 'bg-g-quality text-bg',
};

export function LevelBadge({ level }: { level: QualityLevel }) {
  const { t } = useTranslation();
  return (
    <span className={`rounded-full px-3 py-1 text-[13px] font-bold ${STYLE[level]}`}>
      {t(`level.${level}`)}
    </span>
  );
}
