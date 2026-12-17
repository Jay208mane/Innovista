import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Car,
  CheckCircle2,
  Factory,
  Flame,
  FlaskConical,
  Pill,
  UtensilsCrossed,
} from 'lucide-react';
import { INDUSTRIES } from '../data/industries';
import { fetchIndustriesCatalog } from '../lib/firebase/firestoreService';
import { usePublicCatalog } from '../hooks/usePublicCatalog';
import { CtaSection } from '../components/home/CtaSection';

const INDUSTRY_ICONS: Record<string, React.ReactNode> = {
  automotive: <Car className="h-6 w-6" />,
  'food-processing': <UtensilsCrossed className="h-6 w-6" />,
  pharmaceuticals: <Pill className="h-6 w-6" />,
  foundry: <Flame className="h-6 w-6" />,
  chemicals: <FlaskConical className="h-6 w-6" />,
  'general-manufacturing': <Factory className="h-6 w-6" />,
};

export const IndustriesPage: React.FC = () => {
  const location = useLocation();
  const industries = usePublicCatalog(fetchIndustriesCatalog, INDUSTRIES);

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.replace('#', ''));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
      }
    }
  }, [location.hash]);

  return (
    <div className="pt-28">
      <section className="relative py-14 overflow-hidden">
        <div className="bg-industrial-grid absolute inset-0 opacity-45 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
              SECTOR EXPERTISE
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
              Industries We <span className="text-gradient-tech">Serve</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
              Every industrial vertical carries unique environmental, hygiene, takt-time, and
              safety constraints. Innovista engineers custom machinery aligned with each sector.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2">
            {industries.map((industry, idx) => (
              <motion.article
                key={industry.id}
                id={industry.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="hud-corners metallic-card rounded-2xl p-7 flex flex-col justify-between"
              >
                <div>
                  {industry.image && (
                    <div className="mb-5 overflow-hidden rounded-xl border border-[var(--border-metallic)] bg-[#F7F7F5]">
                      <img
                        src={industry.image}
                        alt={industry.name}
                        loading="lazy"
                        className="aspect-[16/9] w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-glow)] text-[var(--accent-text)]">
                        {INDUSTRY_ICONS[industry.id] ?? <Factory className="h-6 w-6" />}
                      </span>
                      <div>
                        <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[var(--text-muted)]">
                          {industry.code}
                        </span>
                        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                          {industry.name}
                        </h2>
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {industry.summary}
                  </p>

                  <div className="mt-5 border-t border-[var(--border-metallic)] pt-4">
                    <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--accent-text)]">
                      Engineered Applications
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {industry.solutionsDelivered.map((sol) => (
                        <li
                          key={sol}
                          className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                          <span>{sol}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-metallic)] pt-4">
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {industry.impactFocus}
                  </span>
                  <Link
                    to={`/contact?mode=quote&industry=${encodeURIComponent(industry.name)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)] hover:underline"
                  >
                    <span>Discuss {industry.name} Project</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <CtaSection />
    </div>
  );
};

export default IndustriesPage;
