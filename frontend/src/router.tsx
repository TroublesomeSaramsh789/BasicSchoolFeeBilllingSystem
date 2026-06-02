import { Navigate, createBrowserRouter } from 'react-router-dom';

import { AppShellLayout } from './layouts/AppShellLayout';
import { DashboardPage } from './pages/DashboardPage';
import { UserBillsPage } from './pages/UserBillsPage';
import { UserDetailsLayout } from './pages/UserDetailsLayout';
import { UserTransactionsPage } from './pages/UserTransactionsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShellLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      {
        path: 'users/:userId',
        element: <UserDetailsLayout />,
        children: [
          { index: true, element: <Navigate to="bills" replace /> },
          { path: 'bills', element: <UserBillsPage /> },
          { path: 'transactions', element: <UserTransactionsPage /> },
        ],
      },
    ],
  },
]);
