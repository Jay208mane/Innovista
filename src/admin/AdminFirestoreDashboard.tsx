import React, { useEffect, useState } from 'react';
import {
  BriefcaseBusiness,
  Building2,
  FileText,
  GalleryHorizontal,
  MessageSquare,
  Package,
  RefreshCw,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeading, MetricCard } from './components';
import { useAdminAuth } from './AdminAuthContext';
import {
  getDashboardReadError,
  getPrivateCollectionCounts,
  subscribeToLiveCollectionCount,
  type LiveAdminCollection,
  type PrivateCollectionCounts,
} from './firestoreDashboardService';

type CountKey = LiveAdminCollection | keyof PrivateCollectionCounts;
type CountState = { count: number | null; loading: boolean; error: string | null };

export const AdminFirestoreDashboard: React.FC = () => {
  const { authorized } = useAdminAuth();
  const [counts, setCounts] = useState<Record<CountKey, CountState>>({
    products: { count: null, loading: true, error: null },
    projects: { count: null, loading: true, error: null },
    industries: { count: null, loading: true, error: null },
    galleryItems: { count: null, loading: true, error: null },
    inquiries: { count: null, loading: true, error: null },
    quoteRequests: { count: null, loading: true, error: null },
    customers: { count: null, loading: true, error: null },
  });
  const [refreshVersion, setRefreshVersion] = useState(0);

  useEffect(() => {
    if (!authorized) return;
    const liveCollections: LiveAdminCollection[] = ['products', 'projects', 'industries', 'galleryItems'];
    const unsubscribes = liveCollections.map((collectionName) =>
      subscribeToLiveCollectionCount(
        collectionName,
        (count) =>
          setCounts((current) => ({
            ...current,
            [collectionName]: { count, loading: false, error: null },
          })),
        (error) =>
          setCounts((current) => ({
            ...current,
            [collectionName]: { count: null, loading: false, error: getDashboardReadError(error) },
          }))
      )
    );
    return () => {
      unsubscribes.forEach((unsubscribe) => unsubscribe());
    };
  }, [authorized, refreshVersion]);

  useEffect(() => {
    if (!authorized) return;
    let active = true;
    setCounts((current) => ({
      ...current,
      inquiries: { ...current.inquiries, loading: true, error: null },
      quoteRequests: { ...current.quoteRequests, loading: true, error: null },
      customers: { ...current.customers, loading: true, error: null },
    }));
    void getPrivateCollectionCounts()
      .then((result) => {
        if (!active) return;
        setCounts((current) => ({
          ...current,
          inquiries: { count: result.inquiries, loading: false, error: null },
          quoteRequests: { count: result.quoteRequests, loading: false, error: null },
          customers: { count: result.customers, loading: false, error: null },
        }));
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = getDashboardReadError(error);
        setCounts((current) => ({
          ...current,
          inquiries: { count: null, loading: false, error: message },
          quoteRequests: { count: null, loading: false, error: message },
          customers: { count: null, loading: false, error: message },
        }));
      });
    return () => { active = false; };
  }, [authorized, refreshVersion]);

  const metrics: Array<{ key: CountKey; label: string; to: string; icon: React.ReactNode }> = [
    { key: 'products', label: 'Products', to: '/admin/products', icon: <Package className="h-5 w-5" /> },
    { key: 'projects', label: 'Projects', to: '/admin/projects', icon: <BriefcaseBusiness className="h-5 w-5" /> },
    { key: 'industries', label: 'Industries', to: '/admin/industries', icon: <Building2 className="h-5 w-5" /> },
    { key: 'galleryItems', label: 'Gallery items', to: '/admin/gallery', icon: <GalleryHorizontal className="h-5 w-5" /> },
    { key: 'inquiries', label: 'Contact inquiries', to: '/admin/inquiries', icon: <MessageSquare className="h-5 w-5" /> },
    { key: 'quoteRequests', label: 'Quote requests', to: '/admin/quote-requests', icon: <FileText className="h-5 w-5" /> },
    { key: 'customers', label: 'Customers', to: '/admin/customers', icon: <Users className="h-5 w-5" /> },
  ];

  return (
    <>
      <AdminPageHeading
        title="Dashboard overview"
        description="Live Firestore totals for the Innovista Automation admin workspace."
        action={
          <button type="button" onClick={() => setRefreshVersion((value) => value + 1)} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#FFC900] px-4 text-sm font-bold">
            <RefreshCw className="h-4 w-4" /> Refresh counts
          </button>
        }
      />
      <section aria-label="Firestore collection counts" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => {
          const state = counts[metric.key];
          const value = state.loading ? 'Loading…' : state.error ? 'Unavailable' : (state.count ?? 0).toLocaleString('en-IN');
          const detail = state.loading ? 'Loading from Firestore' : state.error ?? (state.count === 0 ? 'No records yet' : 'Current Firestore total');
          return (
            <Link key={metric.key} to={metric.to} className="rounded-2xl focus:outline-none focus:ring-4 focus:ring-[#FFC900]/25">
              <MetricCard label={metric.label} value={value} detail={detail} icon={metric.icon} />
            </Link>
          );
        })}
      </section>
      <p className="mt-8 border-t border-[#E2E2E2] pt-5 text-xs text-[#888888]">
        Counts reflect live data in the connected Firebase project. No records are created by this dashboard.
      </p>
    </>
  );
};
