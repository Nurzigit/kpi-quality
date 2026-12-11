import type { GroupWeights } from '@kpi/core';
import { STORAGE_KEYS, usePersistentState } from '../../lib/usePersistentState';
import { DEFAULT_PROJECT, DEFAULT_VALUES, DEFAULT_WEIGHTS } from './defaults';

/** Общее состояние калькулятора и AI-экрана (хранится в localStorage). */
export function useCalculatorState() {
  const [values, setValues] = usePersistentState<Record<string, number>>(
    STORAGE_KEYS.values,
    DEFAULT_VALUES,
  );
  const [groupWeights, setGroupWeights] = usePersistentState<GroupWeights>(
    STORAGE_KEYS.groupWeights,
    DEFAULT_WEIGHTS,
  );
  const [project, setProject] = usePersistentState<string>(STORAGE_KEYS.project, DEFAULT_PROJECT);
  return { values, setValues, groupWeights, setGroupWeights, project, setProject };
}
