import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import { AppShell } from '@/components/layout/AppShell';
import { AdminShell } from '@/components/layout/AdminShell';
import { RequireAuth } from './guards/RequireAuth';
import { RequireAdmin } from './guards/RequireAdmin';
import { RequireSuperAdmin } from './guards/RequireSuperAdmin';
import { RouteSkeleton } from '@/components/layout/RouteSkeleton';

// ---- Lazy chunks (one per page) ---------------------------------------------
const LandingPage = lazy(() => import('@/features/landing/pages/LandingPage'));
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'));
const ChatPage = lazy(() => import('@/features/chat/pages/ChatPage'));
const HistoryPage = lazy(() => import('@/features/history/pages/HistoryPage'));
const HistoryDetailPage = lazy(() => import('@/features/history/pages/HistoryDetailPage'));
const SettingsPage = lazy(() => import('@/features/settings/pages/SettingsPage'));
const PrivacyPage = lazy(() => import('@/features/legal/pages/PrivacyPage'));
const TermsPage = lazy(() => import('@/features/legal/pages/TermsPage'));
const NotFoundPage = lazy(() => import('@/features/misc/pages/NotFoundPage'));

const AdminDashboard = lazy(() => import('@/features/admin/dashboard/pages/DashboardPage'));
const AdminConsultations = lazy(
  () => import('@/features/admin/consultations/pages/ConsultationsPage'),
);
const AdminFeedback = lazy(() => import('@/features/admin/feedback/pages/FeedbackPage'));
const AdminKb = lazy(() => import('@/features/admin/knowledge-base/pages/KnowledgeBasePage'));
const AdminUsers = lazy(() => import('@/features/admin/users/pages/UsersPage'));

function withSuspense(node: React.ReactNode) {
  return <Suspense fallback={<RouteSkeleton />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  // Public landing & auth
  { path: ROUTES.HOME, element: withSuspense(<LandingPage />) },
  { path: ROUTES.LOGIN, element: withSuspense(<LoginPage />) },
  { path: ROUTES.REGISTER, element: withSuspense(<RegisterPage />) },
  { path: ROUTES.PRIVACY, element: withSuspense(<PrivacyPage />) },
  { path: ROUTES.TERMS, element: withSuspense(<TermsPage />) },

  // Patient app shell
  {
    element: (
      <AppShell>
        <Outlet />
      </AppShell>
    ),
    children: [
      { path: ROUTES.CHAT, element: withSuspense(<ChatPage />) },
      {
        path: ROUTES.HISTORY,
        element: (
          <RequireAuth>
            {withSuspense(<HistoryPage />)}
          </RequireAuth>
        ),
      },
      {
        path: '/history/:logId',
        element: (
          <RequireAuth>
            {withSuspense(<HistoryDetailPage />)}
          </RequireAuth>
        ),
      },
      {
        path: ROUTES.SETTINGS,
        element: (
          <RequireAuth>
            {withSuspense(<SettingsPage />)}
          </RequireAuth>
        ),
      },
    ],
  },

  // Admin shell
  {
    path: ROUTES.ADMIN.ROOT,
    element: (
      <RequireAdmin>
        <AdminShell>
          <Outlet />
        </AdminShell>
      </RequireAdmin>
    ),
    children: [
      { index: true, element: withSuspense(<AdminDashboard />) },
      { path: 'consultations', element: withSuspense(<AdminConsultations />) },
      { path: 'consultations/:id', element: withSuspense(<AdminConsultations />) },
      { path: 'feedback', element: withSuspense(<AdminFeedback />) },
      { path: 'knowledge-base', element: withSuspense(<AdminKb />) },
      {
        path: 'users',
        element: (
          <RequireSuperAdmin>
            {withSuspense(<AdminUsers />)}
          </RequireSuperAdmin>
        ),
      },
    ],
  },

  // Catch-all
  { path: '*', element: withSuspense(<NotFoundPage />) },

  // Convenience redirect: anyone hitting /home goes to landing.
  { path: '/home', element: <Navigate to={ROUTES.HOME} replace /> },
]);
