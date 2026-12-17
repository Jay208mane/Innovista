import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2 } from 'lucide-react';
import { ENGINEERING_PROCESS } from '../../data/company';

gsap.registerPlugin(ScrollTrigger);

export const EngineeringProcessSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (progressLineRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'power2.out',
            duration: 1.1,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 72%',
              once: true,
            },
          }
        );
      }

      gsap.from('.process-step-card', {
        y: 28,
        opacity: 0,
        duration: 0.55,
        stagger: 0.14,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="engineering-process"
      className="relative border-y border-[var(--border-metallic)] bg-[var(--bg-secondary)]/70 py-24 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-16">
          <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
            EXECUTION METHODOLOGY
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            Our <span className="text-gradient-tech">Engineering Process</span>
          </h2>
          <p className="mt-4 text-base text-[var(--text-secondary)]">
            Structured from shop-floor audit to commissioned production run-off, keeping timelines
            transparent and engineering tolerances locked.
          </p>
        </div>

        {/* Horizontal Timeline Track */}
        <div className="relative">
          {/* Desktop Connecting Line */}
          <div className="hidden lg:block absolute top-8 left-6 right-6 h-[2px] bg-[var(--border-metallic)]">
            <div
              ref={progressLineRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-secondary)] to-[var(--accent-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {ENGINEERING_PROCESS.map((item) => (
              <div key={item.stepNumber} className="process-step-card relative flex flex-col">
                {/* Timeline Node */}
                <div className="relative z-10 mb-5 flex items-center gap-3">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--border-accent)] bg-[var(--bg-elevated)] shadow-lg">
                    <span className="font-mono-tech text-lg font-bold text-[var(--accent-text)]">
                      {item.stepNumber}
                    </span>
                  </div>
                  <div className="h-[2px] flex-1 bg-[var(--border-metallic)] lg:hidden" />
                </div>

                {/* Card */}
                <div className="metallic-card flex-1 rounded-2xl p-6">
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.description}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-[var(--border-metallic)] pt-4">
                    {item.deliverables.map((del) => (
                      <li
                        key={del}
                        className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
