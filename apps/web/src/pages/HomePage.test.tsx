import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../auth/AuthProvider';
import '../i18n';
import { passwordScore } from './AuthPage';
import { HomePage } from './HomePage';

afterEach(() => vi.unstubAllGlobals());

function renderWithProviders(ui: React.ReactNode) {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () =>
        new Response(JSON.stringify({ error: 'unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
    ),
  );
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider>
        <MemoryRouter>{ui}</MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe('HomePage', () => {
  it('shows the KPI title and all four KPI groups in Russian', async () => {
    renderWithProviders(<HomePage />);
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toContain('KPI');
    for (const g of ['Временные', 'Стоимостные', 'Качественные', 'Процессные']) {
      expect(screen.getAllByText(g).length).toBeGreaterThan(0);
    }
  });
});

describe('passwordScore', () => {
  it('grows with length, case mix, digits and symbols', () => {
    expect(passwordScore('')).toBe(0);
    expect(passwordScore('abcdefgh')).toBe(1);
    expect(passwordScore('Abcdefgh')).toBe(2);
    expect(passwordScore('Abcdefg1')).toBe(3);
    expect(passwordScore('Abcdefg1!')).toBe(4);
  });
});
