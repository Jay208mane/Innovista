import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Building2,
  Cpu,
  Headset,
  Sliders,
  Users,
} from 'lucide-react';
import { WHY_CHOOSE_ITEMS } from '../../data/company';

const ITEM_ICONS: Record<string, React.ReactNode> = {
  expertise: <Cpu className="h-5 w-5 text-[var(--accent-text)]" />,
  customized: <Sliders className="h-5 w-5 text-[var(--accent-text)]" />,
  quality: <Award className="h-5 w-5 text-[var(--accent-text)]" />,
  manufacturing: <Building2 className="h-5 w-5 text-[var(--accent-text)]" />,
  team: <Users className="h-5 w-5 text-[var(--accent-text)]" />,
  support: <Headset className="h-5 w-5 text-[var(--accent-text)]" />,
};

export const WhyChooseSection: React.FC = () => {
  return (
    <section
      id="why-innovista"
      className="relative border-y border-[var(--border-metallic)] bg-[var(--bg-secondary)]/70 py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
            ENGINEERING ADVANTAGE
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            Why Choose <span className="text-gradient-tech">Innovista Automation</span>
          </h2>
          <p className="mt-4 text-base text-[var(--text-secondary)]">
            Built for demanding factory floors with complete mechanical, electrical, and robotics
            ownership under one roof.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_ITEMS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="metallic-card hud-corners rounded-2xl p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-accent)] bg-[var(--accent-glow)]">
                  {ITEM_ICONS[item.id]}
                </div>
                <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[var(--text-muted)]">
                  {item.metricTag}
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
