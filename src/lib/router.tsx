/**
 * Router — React Router configuration for Constellation
 */
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { GraphPage } from '@/pages/GraphPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <GraphPage />,
  },
  {
    path: '/node/:nodeId',
    element: <GraphPage />,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
