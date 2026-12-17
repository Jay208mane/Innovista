import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, FolderKanban } from 'lucide-react';
import { PROJECTS } from '../../data/projects';
import { fetchProjectsCatalog } from '../../lib/firebase/firestoreService';
import { usePublicCatalog } from '../../hooks/usePublicCatalog';

export const FeaturedProjectsSection: React.FC = () => {
  const projects = usePublicCatalog(fetchProjectsCatalog, PROJECTS);

  return (
    <section id="featured-projects" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end mb-14">
          <div className="max-w-2xl">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
              PROVEN DEPLOYMENTS
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
              Featured <span className="text-gradient-tech">Projects</span>
            </h2>
            <p className="mt-4 text-base text-[var(--text-secondary)]">
              Representative industrial systems engineered across robotic machine tending, component
              washing, leakage inspection, conveyor lines, and custom SPMs.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-glass)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--border-accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]"
          >
            <FolderKanban className="h-4 w-4 text-[var(--accent-text)]" />
            <span>View All Projects</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="group metallic-card flex flex-col overflow-hidden rounded-2xl"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#111111]">
                <img
                  src={project.image}
                  alt={project.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/25 to-transparent" />
                <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                  <span className="rounded-md border border-[#FFBF00]/50 bg-[#111111]/80 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-[#FFBF00] backdrop-blur-md">
                    {project.category}
                  </span>
                </div>
                <span className="absolute bottom-3 left-3.5 font-mono-tech text-[11px] text-[#EEEEEE]">
                  Sector: {project.industry}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-[var(--border-metallic)] pt-4">
                  <Link
                    to={`/projects?highlight=${project.id}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-text)] transition-all group-hover:gap-3"
                  >
                    <span>View Project</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
