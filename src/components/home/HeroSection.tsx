import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Cpu, Factory, ShieldCheck } from 'lucide-react';

export const HeroSection: React.FC = () => {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center overflow-hidden bg-black pt-20 pb-16"
    >
      <picture aria-hidden="true" className="pointer-events-none absolute inset-0">
        <source media="(max-width: 767px)" srcSet="/assets/hero-machinery-mobile.webp" />
        <img
          src="/assets/hero-machinery.webp"
          alt=""
          className="h-full w-full object-cover object-center"
          loading="eager"
          decoding="async"
        />
      </picture>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black/55 md:bg-gradient-to-r md:from-black/90 md:via-black/65 md:to-black/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/45 to-transparent"
      />

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-6">
          {/* Small Heading / HUD Telemetry Badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-accent)] bg-[var(--bg-glass)] px-4 py-1.5 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent-primary)]" />
            </span>
            <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-text)]">
              INDUSTRIAL AUTOMATION &amp; ENGINEERING
            </span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Intelligent Automation.{' '}
            <span className="block text-[#ffbf00]">Precision Engineering.</span>{' '}
            <span className="block">Limitless Possibilities.</span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2 }}
            className="max-w-xl text-base leading-relaxed text-white/85 sm:text-lg"
          >
            We design and manufacture advanced industrial automation solutions that help businesses
            improve productivity, precision, safety, and operational efficiency.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3 }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <Link
              to="/products"
              className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] px-6 py-3.5 text-sm font-semibold text-[#111111] shadow-lg transition-all hover:brightness-105 hover:shadow-[0_8px_22px_var(--accent-glow)]"
            >
              <span>Explore Our Solutions</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              to="/contact?mode=quote"
              className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border-accent)] bg-white px-6 py-3.5 text-sm font-semibold text-[var(--text-primary)] backdrop-blur-md transition-all hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]"
            >
              <span>Discuss Your Project</span>
            </Link>
          </motion.div>

          {/* Animated Industrial Technical HUD Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3"
          >
            {[
              {
                icon: <Cpu className="h-4 w-4 text-[var(--accent-text)]" />,
                code: 'ROBOTIC AUTOMATION',
                label: 'In-house robotic systems',
              },
              {
                icon: <ShieldCheck className="h-4 w-4 text-[var(--accent-text)]" />,
                code: 'QUALITY & SAFETY',
                label: 'Poka-Yoke process control',
              },
              {
                icon: <Factory className="h-4 w-4 text-[var(--accent-text)]" />,
                code: 'KOLHAPUR, INDIA',
                label: 'In-house manufacturing',
              },
            ].map((badge) => (
              <div
                key={badge.code}
                className="hud-corners glass-panel rounded-xl px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2">
                  {badge.icon}
                  <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[var(--accent-text)]">
                    {badge.code}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                  {badge.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>

      </div>

      {/* Scroll Indicator */}
      <motion.a
        href="#company-stats"
        aria-label="Scroll to company statistics"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 inline-flex flex-col items-center gap-1.5 text-white/75 transition-colors hover:text-[var(--accent-primary)]"
      >
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em]">Scroll</span>
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ArrowDown className="h-4 w-4" />
        </motion.span>
      </motion.a>
    </section>
  );
};
