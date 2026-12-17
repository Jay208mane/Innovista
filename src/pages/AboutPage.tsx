import React from 'react';
import { motion } from 'framer-motion';
import { Building2, Clock3, Compass, MapPin, ShieldCheck, Target } from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import { StatsSection } from '../components/home/StatsSection';
import { WhyChooseSection } from '../components/home/WhyChooseSection';
import { CtaSection } from '../components/home/CtaSection';

export const AboutPage: React.FC = () => {
  const websiteSettings = useWebsiteSettings();
  return (
    <div className="pt-28">
      {/* Page Hero */}
      <section className="relative py-16 overflow-hidden">
        <div className="bg-industrial-grid absolute inset-0 opacity-45 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
              CORPORATE PROFILE • EST. 2008
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
              About <span className="text-gradient-tech">Innovista Automation</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {COMPANY_INFO.about.summary}
            </p>
          </motion.div>

          {/* Timeline Milestones */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                year: '2008',
                title: 'Foundation in Kolhapur',
                desc: 'Established in Kolhapur, Maharashtra to serve regional precision machining and foundry manufacturers with custom automation.',
              },
              {
                year: '2015',
                title: 'Innovista Automation Identity',
                desc: 'Rebranded as Innovista Automation — uniting Innovative Vision with robotics, component washing, and testing expertise.',
              },
              {
                year: 'TODAY',
                title: 'Two MIDC Manufacturing Units',
                desc: 'Operating two dedicated plants in MIDC Shiroli with 70+ team members and 1000+ completed automation projects.',
              },
            ].map((item) => (
              <div key={item.year} className="hud-corners metallic-card rounded-2xl p-6">
                <span className="font-mono-tech text-xs font-bold tracking-[0.22em] text-[var(--accent-text)]">
                  {item.year}
                </span>
                <h2 className="mt-2 font-display text-xl font-bold text-[var(--text-primary)]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <StatsSection />

      <section aria-labelledby="about-facilities-gallery" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
              INSIDE INNOVISTA
            </span>
            <h2
              id="about-facilities-gallery"
              className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl"
            >
              Our Manufacturing Facilities
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[2fr_1fr]">
            <figure className="group aspect-video overflow-hidden rounded-2xl border border-[var(--border-metallic)] bg-[var(--bg-secondary)] md:col-span-2 lg:col-span-1">
              <img
                src="/assets/about-factory.webp"
                alt="Aerial view of Innovista Automation's manufacturing facility and team in Shiroli MIDC"
                width={1800}
                height={1001}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </figure>

            <div className="grid grid-cols-1 gap-4 md:col-span-2 md:grid-cols-2 lg:col-span-1 lg:grid-cols-1">
              <figure className="group aspect-video overflow-hidden rounded-2xl border border-[var(--border-metallic)] bg-[var(--bg-secondary)]">
                <img
                  src="/assets/about-robotic-cell.webp"
                  alt="Robotic cell and manufacturing equipment inside Innovista Automation's facility"
                  width={1200}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </figure>

              <figure className="group aspect-video overflow-hidden rounded-2xl border border-[var(--border-metallic)] bg-[var(--bg-secondary)]">
                <img
                  src="/assets/about-robot-arm.webp"
                  alt="Yellow industrial robot inside a guarded Innovista Automation cell"
                  width={1200}
                  height={675}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Vision, Mission & Facilities */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="metallic-card hud-corners rounded-2xl p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-glow)] text-[var(--accent-text)]">
                  <Compass className="h-5 w-5" />
                </span>
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Our Vision
                </h2>
              </div>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                {COMPANY_INFO.about.vision}
              </p>
            </div>

            <div className="metallic-card hud-corners rounded-2xl p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent-glow)] text-[var(--accent-text)]">
                  <Target className="h-5 w-5" />
                </span>
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Our Mission
                </h2>
              </div>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                {COMPANY_INFO.about.mission}
              </p>
            </div>
          </div>

          {/* Facilities */}
          <div className="metallic-card rounded-2xl p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border-metallic)] pb-5">
              <div className="flex items-center gap-3">
                <Building2 className="h-6 w-6 text-[var(--accent-text)]" />
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Manufacturing Infrastructure — Shiroli MIDC, Kolhapur
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--accent-text)]">
                <ShieldCheck className="h-4 w-4" /> QMS Driven Operations
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {websiteSettings.units.map((unit) => (
                <div
                  key={unit.name}
                  className="rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)]/60 p-5"
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                    <MapPin className="h-4 w-4 text-[var(--accent-text)]" />
                    <span>{unit.name}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {unit.address}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_0.8fr]">
            <div className="metallic-card rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <Building2 className="h-6 w-6 text-[var(--accent-text)]" />
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Our Locations
                </h2>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { office: 'Head Office', location: 'Kolhapur, Maharashtra' },
                  { office: 'Branch Office', location: 'Pune, Maharashtra' },
                  { office: 'Branch Office', location: 'Goa' },
                ].map((item) => (
                  <div
                    key={item.location}
                    className="rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)]/60 p-4"
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                      <MapPin className="h-4 w-4 text-[var(--accent-text)]" />
                      <span>{item.office}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {item.location}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="metallic-card rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <Clock3 className="h-6 w-6 text-[var(--accent-text)]" />
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Working Hours
                </h2>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    Tuesday – Sunday
                  </p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">9:00 AM – 6:00 PM</p>
                </div>
                <div className="border-t border-[var(--border-metallic)] pt-4">
                  <p className="text-sm font-bold text-[var(--text-primary)]">Monday</p>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">Closed</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WhyChooseSection />
      <CtaSection />
    </div>
  );
};

export default AboutPage;
