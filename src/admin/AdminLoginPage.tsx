import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { InnovistaLogo } from '../components/common/InnovistaLogo';
import { useAdminAuth } from './AdminAuthContext';

export const AdminLoginPage: React.FC = () => {
  const { configured, loading, user, authorized, error, signIn, signOut, clearError } =
    useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user && authorized) {
      navigate('/admin', { replace: true });
    }
  }, [authorized, loading, navigate, user]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearError();
    setSubmitting(true);
    try {
      await signIn(email, password);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setSubmitting(true);
    try {
      await signOut();
    } catch {
      setSubmitting(false);
      return;
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] px-4 py-8 text-[#171717] sm:px-8 lg:px-12">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between">
        <Link to="/" aria-label="Return to Innovista Automation website">
          <InnovistaLogo />
        </Link>
        <Link to="/" className="text-sm font-semibold text-[#666666] transition hover:text-[#171717]">
          Return to website
        </Link>
      </header>

      <main className="mx-auto grid min-h-[calc(100vh-7rem)] w-full max-w-6xl items-center gap-8 py-10 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden rounded-[2rem] bg-[#171717] p-10 text-white lg:block">
          <div className="mb-16 inline-flex items-center gap-3 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
            <span className="h-2 w-2 rounded-full bg-[#FFC900]" />
            Innovista operations
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#FFC900]">
            Admin workspace
          </p>
          <h1 className="mt-4 max-w-xl text-4xl font-semibold leading-tight text-white xl:text-5xl">
            One clear view of your automation business.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/65">
            Manage product content, customer conversations, quotations, and follow-ups from one
            workspace.
          </p>
          <div className="mt-12 grid grid-cols-3 gap-3">
            {[
              ['01', 'Catalog'],
              ['02', 'Pipeline'],
              ['03', 'Insights'],
            ].map(([number, label]) => (
              <div key={number} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <span className="text-xs font-semibold text-[#FFC900]">{number}</span>
                <p className="mt-3 text-sm font-medium text-white">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-md rounded-[1.75rem] border border-[#E6E6E6] bg-white p-6 shadow-[0_20px_70px_-45px_rgba(0,0,0,0.3)] sm:p-9">
          <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF4CC] text-[#171717]">
            <LockKeyhole className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#806100]">
            Secure access
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-[#171717]">Admin sign in</h2>
          <p className="mt-2 text-sm leading-6 text-[#666666]">
            Sign in with an authorized Innovista administrator account.
          </p>

          {error && (
            <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {error}
            </div>
          )}

          {!configured && (
            <div className="mt-5 rounded-xl border border-[#E5E5E5] bg-[#F7F7F5] p-4 text-sm leading-6 text-[#555555]">
              Firebase Authentication is not configured in this environment. Live admin access is
              unavailable. Configure the Firebase web app environment settings to enable sign-in.
            </div>
          )}

          {user && !authorized && !loading && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              <p role="alert">
                This account is signed in but is not authorized for the admin workspace. An
                administrator must provision the trusted admin claim.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={submitting}
                className="mt-3 font-semibold underline disabled:opacity-60"
              >
                Sign out
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-sm font-semibold text-[#333333]">
                Email address
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={!configured || submitting || loading}
                placeholder="admin@company.com"
                className="h-12 w-full rounded-xl border border-[#DADADA] bg-white px-4 text-sm text-[#171717] outline-none transition placeholder:text-[#999999] focus:border-[#B88B00] focus:ring-4 focus:ring-[#FFC900]/20 disabled:bg-[#F5F5F5]"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-sm font-semibold text-[#333333]">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={!configured || submitting || loading}
                placeholder="Enter your password"
                className="h-12 w-full rounded-xl border border-[#DADADA] bg-white px-4 text-sm text-[#171717] outline-none transition placeholder:text-[#999999] focus:border-[#B88B00] focus:ring-4 focus:ring-[#FFC900]/20 disabled:bg-[#F5F5F5]"
              />
            </div>
            <button
              type="submit"
              disabled={!configured || submitting || loading}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FFC900] px-5 py-3 text-sm font-bold text-[#171717] transition hover:bg-[#F0BD00] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="mt-8 border-t border-[#EEEEEE] pt-5 text-center text-xs text-[#888888]">
            Administrator accounts are provisioned privately. Public registration is disabled.
          </p>
        </section>
      </main>
    </div>
  );
};
