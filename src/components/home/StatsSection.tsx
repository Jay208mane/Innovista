import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { COMPANY_STATS, type CompanyStat } from '../../data/company';

const AnimatedCounter: React.FC<{ stat: CompanyStat }> = ({ stat }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const [displayValue, setDisplayValue] = useState(stat.isYear ? 2000 : 0);

  useEffect(() => {
    if (!isInView) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setDisplayValue(stat.value);
      return;
    }

    const startValue = stat.isYear ? 1995 : 0;
    const durationMs = 1500;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (stat.value - startValue) * eased);
      setDisplayValue(current);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, stat.value, stat.isYear]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45 }}
      className="hud-corners metallic-card rounded-2xl p-6 text-left"
    >
      <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent-text)]">
        {stat.isYear ? 'HERITAGE' : 'MILESTONE'}
      </div>
      <div className="mt-2 font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
        {displayValue}
        <span className="text-[var(--accent-text)]">{stat.suffix}</span>
      </div>
      <h3 className="mt-2 font-display text-base font-semibold text-[var(--text-primary)]">
        {stat.label}
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{stat.sublabel}</p>
    </motion.div>
  );
};

export const StatsSection: React.FC = () => {
  return (
    <section
      id="company-stats"
      className="relative border-y border-[var(--border-metallic)] bg-[var(--bg-secondary)]/60 py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {COMPANY_STATS.map((stat) => (
            <AnimatedCounter key={stat.id} stat={stat} />
          ))}
        </div>
      </div>
    </section>
  );
};
