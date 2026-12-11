import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import '../i18n';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('shows the dissertation title and all four KPI groups in Russian', () => {
    render(<HomePage />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('KPI');
    for (const g of ['Временные', 'Стоимостные', 'Качественные', 'Процессные']) {
      expect(screen.getByText(g)).toBeTruthy();
    }
  });
});
