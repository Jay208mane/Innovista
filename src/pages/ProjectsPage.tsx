import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/projects';
import { fetchProjectsCatalog } from '../lib/firebase/firestoreService';
import { usePublicCatalog } from '../hooks/usePublicCatalog';
import { CtaSection } from '../components/home/CtaSection';

export const ProjectsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const projects = usePublicCatalog(fetchProjectsCatalog, PROJECTS);

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];

  useEffect(() => {
    const highlightId = searchParams.get('highlight');
    if (highlightId) {
      const match = projects.find((p) => p.id === highlightId);
      if (match) setSelectedProject(match);
    }
  }, [projects, searchParams]);

  const closeModal = () => {
    setSelectedProject(null);
    if (searchParams.has('highlight')) {
      searchParams.delete('highlight');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const visibleProjects =
    activeCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <div className="pt-28">
      <section className="relative py-14 overflow-hidden">
        <div className="bg-industrial-grid absolute inset-0 opacity-45 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
              PROJECT ARCHIVE
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
              Projects &amp; <span className="text-gradient-tech">Our Work</span>
            </h1>
            <p className="mt-4 text-base text-[var(--text-secondary)]">
              Explore deployed automation cells, component washers, leak-testing stations, conveyor
              architecture, and custom SPMs engineered by Innovista Automation.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="mt-8 flex flex-wrap gap-2.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  activeCategory === cat
                    ? 'bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-[#111111] shadow-md'
                    : 'border border-[var(--border-metallic)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-accent)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Projects Grid */}
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="group metallic-card flex flex-col overflow-hidden rounded-2xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#111111]">
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/20 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 rounded-md border border-[#FFBF00]/50 bg-[#111111]/80 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-[#FFBF00]">
                    {project.category}
                  </span>
                  <span className="absolute bottom-3 left-3.5 font-mono-tech text-[11px] text-[#EEEEEE]">
                    Industry: {project.industry}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                      {project.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border-metallic)] pt-4">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-text)] hover:underline"
                    >
                      <span>View Project Specs</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/80 p-4 backdrop-blur-md"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[var(--border-accent)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close project details"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:border-[var(--border-accent)]"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent-text)]">
                {selectedProject.category} • {selectedProject.industry}
              </span>
              <h2 className="mt-2 pr-10 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {selectedProject.title}
              </h2>

              <div className="mt-5 overflow-hidden rounded-2xl border border-[var(--border-metallic)] bg-[#111111]">
                <img
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>

              {selectedProject.imageUrls && selectedProject.imageUrls.length > 0 && (
                <div className="mt-4">
                  <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                    Project Gallery
                  </h3>
                  <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {selectedProject.imageUrls.map((url, idx) => (
                      <a
                        key={`${url}-${idx}`}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="overflow-hidden rounded-xl border border-[var(--border-metallic)] bg-[#F7F7F5]"
                      >
                        <img
                          src={url}
                          alt={`${selectedProject.title} gallery ${idx + 1}`}
                          loading="lazy"
                          className="aspect-[16/10] w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {selectedProject.summary}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                    Engineering Highlights
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {selectedProject.engineeringHighlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-secondary)]"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                    Key Deliverables
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedProject.deliverables.map((d) => (
                      <span
                        key={d}
                        className="rounded-lg border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-metallic)] pt-5">
                <Link
                  to={`/products/${selectedProject.categorySlug}`}
                  className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
                >
                  Explore {selectedProject.category} Line &rarr;
                </Link>
                <Link
                  to={`/contact?mode=quote&category=${encodeURIComponent(selectedProject.category)}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] px-5 py-2.5 text-xs font-semibold text-[#111111]"
                >
                  <span>Request Similar System</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <CtaSection />
    </div>
  );
};

export default ProjectsPage;
