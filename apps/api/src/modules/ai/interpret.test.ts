import { assess, buildInsights } from '@kpi/core';
import { describe, expect, it } from 'vitest';
import { ruleBasedText } from './interpret.js';

describe('ruleBasedText', () => {
  it('explains Q, weak zones and priorities in Russian', () => {
    const text = ruleBasedText(
      buildInsights(assess({ testCoverage: 40, onTimeTasks: 95, budgetDeviation: 30 })),
    );
    expect(text).toContain('Q = ');
    expect(text).toContain('Слабые зоны');
    expect(text).toContain('покрытие кода тестами');
  });
});
