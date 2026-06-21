import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

import MainLayout from '../layouts/MainLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';

// Public pages
const HomePage = lazy(() => import('../pages/home/HomePage'));
const ListingsPage = lazy(() => import('../pages/listings/ListingsPage'));
const PropertyPage = lazy(() => import('../pages/property/PropertyPage'));
const MapPage = lazy(() => import('../pages/map/MapPage'));
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'));
const UnauthorizedPage = lazy(() => import('../pages/UnauthorizedPage'));
const EditPropertyPage = lazy(() =>
  import('../pages/dashboard/EditPropertyPage')
);

// Dashboard pages
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'));
const AddPropertyPage = lazy(() =>
  import('../pages/dashboard/AddPropertyPage')
);
const MyListingsPage = lazy(() => import('../pages/dashboard/MyListingsPage'));
const BookingsPage = lazy(() => import('../pages/dashboard/BookingsPage'));
const SavedPage = lazy(() => import('../pages/dashboard/SavedPage'));
const ClientsPage = lazy(() => import('../pages/dashboard/ClientsPage'));
const RoomsPage = lazy(() => import('../pages/dashboard/RoomsPage'));
const AnalyticsPage = lazy(() => import('../pages/dashboard/AnalyticsPage'));
const SettingsPage = lazy(() => import('../pages/dashboard/SettingsPage'));

// Admin pages
const AdminPage = lazy(() => import('../pages/admin/AdminPage'));
const AdminUsersPage = lazy(() => import('../pages/admin/UsersPage'));
const AdminPropertiesPage = lazy(() => import('../pages/admin/PropertiesPage'));
const AdminPartnersPage = lazy(() => import('../pages/admin/PartnersPage'));

const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="w-8 h-8 rounded-full border-2 border-forest-200 border-t-forest-500 animate-spin" />
  </div>
);

const Wrap = ({ children }) => (
  <Suspense fallback={<PageLoader />}>{children}</Suspense>
);

const router = createBrowserRouter([
  // Public routes
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: (
          <Wrap>
            <HomePage />
          </Wrap>
        ),
      },
      {
        path: 'listings',
        element: (
          <Wrap>
            <ListingsPage />
          </Wrap>
        ),
      },
      {
        path: 'property/:id',
        element: (
          <Wrap>
            <PropertyPage />
          </Wrap>
        ),
      },
      {
        path: 'map',
        element: (
          <Wrap>
            <MapPage />
          </Wrap>
        ),
      },
      {
        path: 'login',
        element: (
          <Wrap>
            <LoginPage />
          </Wrap>
        ),
      },
      {
        path: 'register',
        element: (
          <Wrap>
            <RegisterPage />
          </Wrap>
        ),
      },
      {
        path: 'unauthorized',
        element: (
          <Wrap>
            <UnauthorizedPage />
          </Wrap>
        ),
      },
    ],
  },

  // Dashboard routes (all non-admin roles)
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute roles={['tenant', 'landlord', 'agent', 'hotel']}>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: (
          <Wrap>
            <DashboardPage />
          </Wrap>
        ),
      },
      {
        path: 'add-property',
        element: (
          <Wrap>
            <AddPropertyPage />
          </Wrap>
        ),
      },
      {
        path: 'properties',
        element: (
          <Wrap>
            <MyListingsPage />
          </Wrap>
        ),
      },
      {
        path: 'edit-property/:id',
        element: (
          <Wrap>
            <EditPropertyPage />
          </Wrap>
        ),
      },
      {
        path: 'bookings',
        element: (
          <Wrap>
            <BookingsPage />
          </Wrap>
        ),
      },
      {
        path: 'saved',
        element: (
          <Wrap>
            <SavedPage />
          </Wrap>
        ),
      },
      {
        path: 'clients',
        element: (
          <Wrap>
            <ClientsPage />
          </Wrap>
        ),
      },
      {
        path: 'rooms',
        element: (
          <Wrap>
            <RoomsPage />
          </Wrap>
        ),
      },
      {
        path: 'analytics',
        element: (
          <Wrap>
            <AnalyticsPage />
          </Wrap>
        ),
      },
      {
        path: 'settings',
        element: (
          <Wrap>
            <SettingsPage />
          </Wrap>
        ),
      },
    ],
  },

  // Admin routes
  {
    path: '/admin',
    element: (
      <ProtectedRoute roles={['admin']}>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: (
          <Wrap>
            <AdminPage />
          </Wrap>
        ),
      },
      {
        path: 'users',
        element: (
          <Wrap>
            <AdminUsersPage />
          </Wrap>
        ),
      },
      {
        path: 'properties',
        element: (
          <Wrap>
            <AdminPropertiesPage />
          </Wrap>
        ),
      },
      {
        path: 'partners',
        element: (
          <Wrap>
            <AdminPartnersPage />
          </Wrap>
        ),
      },
      {
        path: 'settings',
        element: (
          <Wrap>
            <SettingsPage />
          </Wrap>
        ),
      },
    ],
  },

  // 404
  {
    path: '*',
    element: (
      <Wrap>
        <NotFoundPage />
      </Wrap>
    ),
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
