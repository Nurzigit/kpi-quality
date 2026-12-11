import { createBrowserRouter } from 'react-router';
import { Layout } from './Layout';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';

/** Новые страницы (метод, калькулятор и т.д.) подключаются через lazy, чтобы не раздувать бандл. */
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
