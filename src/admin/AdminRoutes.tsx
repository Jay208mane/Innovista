import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { AdminAuthProvider, useAdminAuth } from './AdminAuthContext';
import { AdminFirestoreDashboard } from './AdminFirestoreDashboard';
import { AdminLoginPage } from './AdminLoginPage';
import { AdminLayout } from './AdminLayout';
import {
  AnalyticsPage,
  CustomersPage,
  GalleryPage,
  IndustriesPage,
  InquiriesPage,
  ProductsPage,
  ProjectsPage,
  QuoteRequestsPage,
  SettingsPage,
} from './AdminManagementPages';

const AdminLoading: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-4">
    <div role="status" className="rounded-2xl border border-[#E5E5E5] bg-white px-6 py-5 text-sm text-[#666666]">
      Checking administrator access…
    </div>
  </div>
);

const AdminAccessDenied: React.FC = () => {
  const { error, signOut } = useAdminAuth();
  const [signingOut, setSigningOut] = React.useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch {
      setSigningOut(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-4 py-10">
      <section className="w-full max-w-lg rounded-3xl border border-[#E5E5E5] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-[#171717]">Admin access required</h1>
        <p className="mt-2 text-sm leading-6 text-[#666666]">
          {error
            ? 'Administrator access could not be verified. Check your connection or contact an administrator.'
            : 'This account is not authorized for the Innovista admin workspace. Ask an administrator to provision access.'}
        </p>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#171717] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#333333] disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </section>
    </main>
  );
};

const ProtectedAdminLayout: React.FC = () => {
  const { configured, loading, user, authorized } = useAdminAuth();
  if (loading) return <AdminLoading />;
  if (!configured) return <AdminLoginPage />;
  if (!user) return <AdminLoginPage />;
  if (!authorized) return <AdminAccessDenied />;
  return <AdminLayout />;
};

const AdminRouteContent: React.FC = () => (
  <AdminAuthProvider>
    <Routes>
      <Route path="dashboard" element={<Navigate to="/admin" replace />} />
      <Route path="login" element={<Navigate to="/admin" replace />} />
      <Route element={<ProtectedAdminLayout />}>
        <Route index element={<AdminFirestoreDashboard />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="industries" element={<IndustriesPage />} />
        <Route path="gallery" element={<GalleryPage />} />
        <Route path="inquiries" element={<InquiriesPage />} />
        <Route path="quote-requests" element={<QuoteRequestsPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  </AdminAuthProvider>
);

export const AdminRoutes: React.FC = () => <AdminRouteContent />;

export default AdminRoutes;
