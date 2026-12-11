import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router';
import { RequireAuth } from '../auth/RequireAuth';
import { AuthPage } from '../pages/AuthPage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { Layout } from './Layout';

// Защищённые страницы грузятся лениво: гости не скачивают их код.
const CalculatorPage = lazy(() => import('../pages/CalculatorPage'));
const AiPage = lazy(() => import('../pages/AiPage'));

const guarded = (page: ReactNode) => (
  <RequireAuth>
    <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>{page}</Suspense>
  </RequireAuth>
);

export const router = createBrowserRouter([
  { path: '/auth', element: <AuthPage /> },
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'calculator', element: guarded(<CalculatorPage />) },
      { path: 'ai', element: guarded(<AiPage />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
