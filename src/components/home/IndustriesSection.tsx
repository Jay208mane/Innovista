import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Car,
  Factory,
  Flame,
  FlaskConical,
  Pill,
  UtensilsCrossed,
} from 'lucide-react';
import { INDUSTRIES } from '../../data/industries';
import { fetchIndustriesCatalog } from '../../lib/firebase/firestoreService';
import { usePublicCatalog } from '../../hooks/usePublicCatalog';

const INDUSTRY_ICONS: Record<string, React.ReactNode> = {
  automotive: <Car className="h-5 w-5" />,
  'food-processing': <UtensilsCrossed className="h-5 w-5" />,
  pharmaceuticals: <Pill className="h-5 w-5" />,
  foundry: <Flame className="h-5 w-5" />,
  chemicals: <FlaskConical className="h-5 w-5" />,
  'general-manufacturing': <Factory className="h-5 w-5" />,
};

export const IndustriesSection: React.FC = () => {
  const industries = usePublicCatalog(fetchIndustriesCatalog, INDUSTRIES);

  return (
    <section id="industries" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end mb-14">
          <div className="max-w-2xl">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
              DOMAIN SPECIALIZATION
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
              Industries We <span className="text-gradient-tech">Serve</span>
            </h2>
            <p className="mt-4 text-base text-[var(--text-secondary)]">
              Sector-tailored machinery engineered for automotive precision, food hygiene,
              pharmaceutical cleanliness, and heavy foundry resilience.
            </p>
          </div>
          <Link
            to="/industries"
            className="inline-flex items-center gap-2 self-start text-sm font-semibold text-[var(--accent-text)] hover:underline"
          >
            <span>Explore All Sectors</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {industries.map((industry, idx) => (
            <motion.div
              key={industry.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              className="group metallic-card rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                {industry.image && (
                  <div className="mb-4 overflow-hidden rounded-xl border border-[var(--border-metallic)] bg-[#F7F7F5]">
                    <img
                      src={industry.image}
                      alt={industry.name}
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] text-[var(--accent-text)] transition-colors group-hover:border-[var(--border-accent)] group-hover:bg-[var(--accent-glow)]">
                    {INDUSTRY_ICONS[industry.id] ?? <Factory className="h-5 w-5" />}
                  </span>
                  <span className="font-mono-tech text-[11px] tracking-widest text-[var(--text-muted)]">
                    {industry.code}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors">
                  {industry.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {industry.summary}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-[var(--border-metallic)] pt-4">
                  {industry.solutionsDelivered.slice(0, 3).map((sol) => (
                    <li
                      key={sol}
                      className="flex items-start gap-2 text-xs text-[var(--text-muted)]"
                    >
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-primary)]" />
                      <span>{sol}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 pt-3">
                <Link
                  to={`/industries#${industry.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)]"
                >
                  <span>Sector Capabilities</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
