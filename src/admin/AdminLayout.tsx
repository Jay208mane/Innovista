import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  BriefcaseBusiness,
  Building2,
  ChevronLeft,
  ChevronRight,
  FileText,
  GalleryHorizontal,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { InnovistaLogo } from '../components/common/InnovistaLogo';
import { useAdminAuth } from './AdminAuthContext';

const navigation = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Projects', to: '/admin/projects', icon: BriefcaseBusiness },
  { label: 'Industries', to: '/admin/industries', icon: Building2 },
  { label: 'Gallery', to: '/admin/gallery', icon: GalleryHorizontal },
  { label: 'Inquiries', to: '/admin/inquiries', icon: MessageSquare },
  { label: 'Quote Requests', to: '/admin/quote-requests', icon: FileText },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export const AdminLayout: React.FC = () => {
  const { user, signOut } = useAdminAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch {
      setSigningOut(false);
    }
  };

  const sidebar = (mode: 'desktop' | 'mobile') => {
    const isCollapsed = mode === 'desktop' && collapsed;
    return (
      <aside
        className={`static z-40 flex h-screen min-h-0 shrink-0 flex-col overflow-hidden border-r border-[#E5E7EB] bg-white text-[#171717] transition-[width] duration-200 lg:fixed lg:left-0 lg:top-0 ${
          isCollapsed ? 'w-[82px]' : 'w-[252px]'
        }`}
      >
        <div
          className={`flex h-[72px] shrink-0 border-b border-[#E5E7EB] ${
            isCollapsed ? 'flex-col items-center justify-center gap-1 px-2 py-1' : 'items-center justify-between px-4'
          }`}
        >
          <div className="flex items-center justify-center">
            <InnovistaLogo size={isCollapsed ? 'sidebar-collapsed' : 'navbar'} />
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            className={`hidden ${
              isCollapsed ? 'h-8 w-8' : 'h-9 w-9'
            } items-center justify-center rounded-lg text-[#4B5563] hover:bg-[#F3F4F6] lg:flex`}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5563] hover:bg-[#F3F4F6] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={isCollapsed ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-xl border-l-2 px-3 text-sm font-semibold transition ${
                    isActive
                      ? 'border-[#2F855A] bg-[#F3F4F6] text-[#171717]'
                      : 'border-transparent text-[#374151] hover:bg-[#F7F7F7] hover:text-[#171717]'
                  } ${isCollapsed ? 'justify-center' : ''}`
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {!isCollapsed && <span className="block">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
        <div className="shrink-0 border-t border-[#E5E7EB] p-3">
          <div className={`rounded-xl ${isCollapsed ? 'p-2' : 'p-3'}`}>
            {!isCollapsed && (
              <p className="truncate text-xs text-[#6B7280]" title={user?.email ?? ''}>
                {user?.email ?? 'Administrator'}
              </p>
            )}
          </div>
        </div>
      </aside>
    );
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#171717]">
      <div className="hidden lg:block">
        {sidebar('desktop')}
      </div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[#171717]/50"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation overlay"
          />
          <div className="relative z-10 h-full w-[252px]">{sidebar('mobile')}</div>
        </div>
      )}
      <div className={`transition-[padding] duration-200 ${collapsed ? 'lg:pl-[82px]' : 'lg:pl-[252px]'}`}>
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#E7E7E7] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E5E5] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-bold">Innovista Admin</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden max-w-[220px] truncate text-sm text-[#666666] md:inline">
              {user?.email ?? 'Administrator'}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="min-h-11 rounded-xl bg-[#171717] px-4 text-sm font-semibold text-white hover:bg-[#333333] disabled:opacity-50"
            >
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
