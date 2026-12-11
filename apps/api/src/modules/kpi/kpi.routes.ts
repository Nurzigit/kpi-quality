import {
  KPI_CATALOG,
  KPI_GROUPS,
  LIFECYCLE_STAGES,
  DEFAULT_GROUP_WEIGHTS,
  LEVEL_THRESHOLDS,
} from '@kpi/core';
import { Router } from 'express';

/** Справочник метода: группы, KPI, этапы ЖЦ, веса и пороги по умолчанию. */
export const kpiRouter = Router().get('/catalog', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=3600');
  res.json({
    groups: KPI_GROUPS,
    kpis: KPI_CATALOG,
    lifecycle: LIFECYCLE_STAGES,
    defaultGroupWeights: DEFAULT_GROUP_WEIGHTS,
    thresholds: LEVEL_THRESHOLDS,
  });
});
