import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, MapPin, Target } from 'lucide-react';
import { COMPANY_INFO } from '../../data/company';
import { useWebsiteSettings } from '../../hooks/useWebsiteSettings';

export const AboutSection: React.FC = () => {
  const websiteSettings = useWebsiteSettings();
  return (
    <section
      id="about-innovista"
      className="relative border-t border-[var(--border-metallic)] bg-[var(--bg-secondary)]/60 py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Narrative */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-6"
          >
            <div>
              <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
                ABOUT INNOVISTA
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                Engineering Excellence from{' '}
                <span className="text-gradient-tech">Kolhapur Since 2008</span>
              </h2>
            </div>

            <p className="text-base leading-relaxed text-[var(--text-secondary)]">
              {COMPANY_INFO.about.summary}
            </p>

            <div className="flex items-start gap-3 rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-elevated)] p-4">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-text)]" />
              <div className="text-xs leading-relaxed text-[var(--text-secondary)]">
                <p className="font-semibold text-[var(--text-primary)]">
                  Two Integrated Manufacturing Facilities in MIDC Shiroli, Kolhapur
                </p>
                <p className="mt-1">{websiteSettings.units[0].address}</p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] px-5 py-3 text-sm font-semibold text-[var(--accent-text)] transition-all hover:brightness-105"
              >
                <span>Read Our Full Story</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>

          {/* Right Vision & Mission Cards */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-5"
          >
            <div className="hud-corners metallic-card rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-glow)] text-[var(--accent-text)]">
                  <Compass className="h-5 w-5" />
                </span>
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--accent-text)]">
                    DIRECTION
                  </span>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Our Vision
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {COMPANY_INFO.about.vision}
              </p>
            </div>

            <div className="hud-corners metallic-card rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-glow)] text-[var(--accent-text)]">
                  <Target className="h-5 w-5" />
                </span>
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--accent-text)]">
                    COMMITMENT
                  </span>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    Our Mission
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                {COMPANY_INFO.about.mission}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
