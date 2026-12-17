import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, PhoneCall } from 'lucide-react';

export const CtaSection: React.FC = () => {
  return (
    <section id="cta" className="relative py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.55 }}
          className="relative overflow-hidden rounded-3xl border border-[var(--border-metallic)] bg-white px-6 py-14 text-center shadow-lg sm:px-12 lg:py-20"
        >
          <div className="bg-industrial-grid absolute inset-0 opacity-30 pointer-events-none" />

          <div className="relative z-10 mx-auto max-w-3xl space-y-6">
            <span className="inline-block rounded-full border border-[var(--border-accent)] bg-[var(--accent-glow)] px-4 py-1 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--accent-text)]">
              INDUSTRIAL AUTOMATION PARTNER
            </span>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              Let&apos;s Engineer Your Next Automation Solution.
            </h2>
            <p className="mx-auto max-w-2xl text-base text-[var(--text-secondary)]">
              Share your part drawings, cycle-time targets, or plant layout constraints with our
              Kolhapur engineering team to receive a tailored technical proposal.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                to="/contact?mode=quote"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-7 py-3.5 text-sm font-semibold text-[#111111] shadow-sm transition-colors hover:bg-[var(--accent-secondary)]"
              >
                <span>Request a Quote</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-accent)] bg-white px-7 py-3.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]"
              >
                <PhoneCall className="h-4 w-4" />
                <span>Contact Our Team</span>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
