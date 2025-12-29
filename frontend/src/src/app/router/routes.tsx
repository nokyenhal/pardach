import { createBrowserRouter, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { ErrorBoundary } from '../../shared/components/common/ErrorBoundary';
import { LoadingSpinner } from '../../shared/components/ui/LoadingSpinner';
import { ProtectedRoute } from './guards';
import { ROLES } from '../../shared/constants';

// Lazy load pages for better performance
const DashboardPage = lazy(() => import('../../features/dashboard/pages/DashboardPage'));
const OrdersPage = lazy(() => import('../../features/orders/pages/OrdersPage'));
const CreateOrderPage = lazy(() => import('../../features/orders/pages/CreateOrderPageNew'));
const OrderDetailPage = lazy(() => import('../../features/orders/pages/OrderDetailPage'));
const DesignerOrdersPage = lazy(() => import('../../features/orders/pages/DesignerOrdersPage'));
const CatalogPage = lazy(() => import('../../features/catalog/pages/CatalogPage'));
const DesignListPage = lazy(() => import('../../features/catalog/pages/DesignListPage'));
const CreateDesignPage = lazy(() => import('../../features/catalog/pages/CreateDesignPage'));
const EditDesignPage = lazy(() => import('../../features/catalog/pages/EditDesignPage'));
const DesignUploadPreviewPage = lazy(() => import('../../features/catalog/pages/DesignUploadPreviewPage'));
const DesignDetailPage = lazy(() => import('../../features/catalog/pages/DesignDetailPage'));
const CategoryManagementPage = lazy(() => import('../../features/catalog/pages/CategoryManagementPage'));
const FamilyManagementPage = lazy(() => import('../../features/catalog/pages/FamilyManagementPage'));
const TagManagementPage = lazy(() => import('../../features/catalog/pages/TagManagementPage'));
const DesignTasksKanbanPage = lazy(() => import('../../features/design/pages/DesignTasksKanbanPage'));
const DesignTaskDetailsPage = lazy(() => import('../../features/design/pages/DesignTaskDetailsPage'));
const SetDesignListPage = lazy(() => import('../../features/sets/pages/SetDesignListPage'));
const SetDesignDetailPage = lazy(() => import('../../features/sets/pages/SetDesignDetailPage'));
const SetsManagementPage = lazy(() => import('../../features/sets/pages/SetsManagementPage'));
const SizesPage = lazy(() => import('../../features/sizes/pages/SizesPage'));
const SizeManagementPage = lazy(() => import('../../features/sizes/pages/SizeManagementPage'));
const SetsPage = lazy(() => import('../../features/sets/pages/SetsPage'));
const WorkshopDashboard = lazy(() => import('../../pages/workshop/WorkshopDashboard'));
const CustomersPage = lazy(() => import('../../features/customers/pages/CustomersPage'));
const CustomerDetailPage = lazy(() => import('../../features/customers/pages/CustomerDetailPage'));
const LoginPage = lazy(() => import('../../features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('../../features/auth/pages/RegisterPage'));
const ProfilePage = lazy(() => import('../../features/auth/pages/ProfilePage'));
const UserManagementPage = lazy(() => import('../../features/auth/pages/UserManagementPage'));
const RoleManagementPage = lazy(() => import('../../features/auth/pages/RoleManagementPage'));
const AuthPage = lazy(() => import('../../pages/AuthPage'));
const BusinessManagementPage = lazy(() => import('../../pages/admin/BusinessManagementPage'));
const AuditLogsPage = lazy(() => import('../../pages/admin/AuditLogsPage'));
const NotificationSettingsPage = lazy(() => import('../../pages/NotificationSettingsPage'));
const PaymentCallbackPage = lazy(() => import('../../pages/PaymentCallbackPage'));
const PaymentHistoryPage = lazy(() => import('../../pages/PaymentHistoryPage'));
const PaymentsManagementPage = lazy(() => import('../../pages/admin/PaymentsManagementPage'));
// WorkshopDashboard already lazy loaded above
const WorkshopOrderDetail = lazy(() => import('../../pages/workshop/WorkshopOrderDetail'));
const NotificationCenterPage = lazy(() => import('../../pages/NotificationCenterPage'));
const CommunicationCenterPage = lazy(() => import('../../pages/CommunicationCenterPage'));
const ReportsPage = lazy(() => import('../../pages/ReportsPage'));
const AnalyticsPage = lazy(() => import('../../pages/AnalyticsPage'));
const TemplatesPage = lazy(() => import('../../features/templates/pages/TemplatesPage'));
const OnboardingPage = lazy(() => import('../../pages/OnboardingPage'));

export const router = createBrowserRouter(
  [
    {
      path: '/onboarding',
      element: (
        <Suspense fallback={<LoadingSpinner />}>
          <ErrorBoundary>
            <OnboardingPage />
          </ErrorBoundary>
        </Suspense>
      ),
    },
    {
      path: '/auth',
      element: (
        <Suspense fallback={<LoadingSpinner />}>
          <ErrorBoundary>
            <AuthPage />
          </ErrorBoundary>
        </Suspense>
      ),
    },
    {
      path: '/auth/login',
      element: (
        <Suspense fallback={<LoadingSpinner />}>
          <ErrorBoundary>
            <LoginPage />
          </ErrorBoundary>
        </Suspense>
      ),
    },
    {
      path: '/auth/register',
      element: (
        <Suspense fallback={<LoadingSpinner />}>
          <ErrorBoundary>
            <RegisterPage />
          </ErrorBoundary>
        </Suspense>
      ),
    },
    {
      path: '/login',
      element: <Navigate to="/auth/login" replace />,
    },
    {
      path: '/',
      element: <ProtectedRoute />,
      children: [
        {
          index: true,
          element: <Navigate to="/dashboard" replace />,
        },
        {
          path: 'dashboard',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <DashboardPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'orders',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <OrdersPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'orders/new',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <CreateOrderPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'orders/:id',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <OrderDetailPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'designer/orders',
          element: (
            <ProtectedRoute roles={['admin', 'designer', 'set_designer', 'graphic_designer']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ErrorBoundary>
                  <DesignerOrdersPage />
                </ErrorBoundary>
              </Suspense>
            </ProtectedRoute>
          ),
        },
        {
          path: 'design/tasks',
          element: (
            <ProtectedRoute roles={['admin', 'designer', 'set_designer', 'graphic_designer']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ErrorBoundary>
                  <DesignTasksKanbanPage />
                </ErrorBoundary>
              </Suspense>
            </ProtectedRoute>
          ),
        },
        {
          path: 'design/tasks/:id',
          element: (
            <ProtectedRoute roles={['admin', 'designer', 'set_designer', 'graphic_designer']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ErrorBoundary>
                  <DesignTaskDetailsPage />
                </ErrorBoundary>
              </Suspense>
            </ProtectedRoute>
          ),
        },
        {
          path: 'catalog',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <DesignListPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'catalog/create',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <CreateDesignPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'catalog/upload',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <DesignUploadPreviewPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'catalog/:id/edit',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <EditDesignPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'catalog/:id',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <DesignDetailPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'catalog/categories',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <CategoryManagementPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'catalog/families',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <FamilyManagementPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'catalog/tags',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <TagManagementPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'sizes',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <SizesPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'sizes/management',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <SizeManagementPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'templates',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <TemplatesPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'sets',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <SetDesignListPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'sets/management',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <SetsManagementPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'sets/:id',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <SetDesignDetailPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'workshop',
          element: (
            <ProtectedRoute roles={[ROLES.ADMIN, ROLES.BUSINESS_OWNER, ROLES.WORKSHOP_MANAGER, ROLES.WORKSHOP_OPERATOR, ROLES.OPERATOR]}>
              <Suspense fallback={<LoadingSpinner />}>
                <ErrorBoundary>
                  <WorkshopDashboard />
                </ErrorBoundary>
              </Suspense>
            </ProtectedRoute>
          ),
        },
        {
          path: 'workshop/orders/:id',
          element: (
            <ProtectedRoute roles={['admin', 'operator', 'workshop_manager']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ErrorBoundary>
                  <WorkshopOrderDetail />
                </ErrorBoundary>
              </Suspense>
            </ProtectedRoute>
          ),
        },
        {
          path: 'customers',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <CustomersPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'customers/:id',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <CustomerDetailPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'profile',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <ProfilePage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'admin/users',
          element: (
            <ProtectedRoute roles={['admin', 'business_owner']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ErrorBoundary>
                  <UserManagementPage />
                </ErrorBoundary>
              </Suspense>
            </ProtectedRoute>
          ),
        },
        {
          path: 'admin/roles',
          element: (
            <ProtectedRoute roles={['admin', 'business_owner']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ErrorBoundary>
                  <RoleManagementPage />
                </ErrorBoundary>
              </Suspense>
            </ProtectedRoute>
          ),
        },
        {
          path: 'admin/businesses',
          element: (
            <ProtectedRoute roles={['admin', 'business_owner']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ErrorBoundary>
                  <BusinessManagementPage />
                </ErrorBoundary>
              </Suspense>
            </ProtectedRoute>
          ),
        },
        {
          path: 'admin/audit-logs',
          element: (
            <ProtectedRoute roles={['admin', 'business_owner']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ErrorBoundary>
                  <AuditLogsPage />
                </ErrorBoundary>
              </Suspense>
            </ProtectedRoute>
          ),
        },
        {
          path: 'notifications/settings',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <NotificationSettingsPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'payments',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <PaymentHistoryPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'admin/payments',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <PaymentsManagementPage />
              </ErrorBoundary>
            </Suspense>
          ),
          // Only admins can access this route
        },
        {
          path: 'notifications',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <NotificationCenterPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'communication',
          element: (
            <Suspense fallback={<LoadingSpinner />}>
              <ErrorBoundary>
                <CommunicationCenterPage />
              </ErrorBoundary>
            </Suspense>
          ),
        },
        {
          path: 'reports',
          element: (
            <ProtectedRoute roles={['admin', 'business_owner']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ErrorBoundary>
                  <ReportsPage />
                </ErrorBoundary>
              </Suspense>
            </ProtectedRoute>
          ),
        },
        {
          path: 'analytics',
          element: (
            <ProtectedRoute roles={['admin', 'business_owner']}>
              <Suspense fallback={<LoadingSpinner />}>
                <ErrorBoundary>
                  <AnalyticsPage />
                </ErrorBoundary>
              </Suspense>
            </ProtectedRoute>
          ),
        },
      ],
    },
    {
      path: '/payment/callback',
      element: (
        <Suspense fallback={<LoadingSpinner />}>
          <ErrorBoundary>
            <PaymentCallbackPage />
          </ErrorBoundary>
        </Suspense>
      ),
    },
    {
      path: '*',
      element: <Navigate to="/dashboard" replace />,
    },
  ],
  {
    future: {
      v7_startTransition: true,
    } as any,
  }
);