import { useEffect, useState } from 'react';

/** useState, сохраняемый в localStorage: калькулятор и AI-экран делят значения KPI и веса. */
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}

export const STORAGE_KEYS = {
  values: 'kpi.values',
  groupWeights: 'kpi.groupWeights',
  project: 'kpi.project',
} as const;
