import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Layers } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../../data/products';
import { fetchProductsCatalog } from '../../lib/firebase/firestoreService';
import { usePublicCatalog } from '../../hooks/usePublicCatalog';

export const ProductsSection: React.FC = () => {
  const categories = usePublicCatalog(fetchProductsCatalog, PRODUCT_CATEGORIES);

  return (
    <section id="solutions" className="relative py-24 overflow-hidden">
      <div className="bg-industrial-grid absolute inset-0 opacity-45 pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end mb-14">
          <div className="max-w-2xl">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
              CORE SYSTEMS PORTFOLIO
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              Products &amp; <span className="text-gradient-tech">Automation Solutions</span>
            </h2>
            <p className="mt-4 text-base text-[var(--text-secondary)]">
              Six specialized industrial automation verticals engineered in-house for high
              repeatability, plant safety, and seamless integration.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-glass)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--border-accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]"
          >
            <Layers className="h-4 w-4 text-[var(--accent-text)]" />
            <span>View Full Catalog</span>
          </Link>
        </div>

        {/* 6 Interactive Category Cards */}
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, idx) => (
            <motion.article
              key={category.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="group metallic-card flex flex-col overflow-hidden rounded-2xl"
            >
              {/* Visual Header */}
              <Link
                to={`/products/${category.slug}`}
                className="relative aspect-[16/10] w-full overflow-hidden bg-[#111111]"
              >
                <img
                  src={category.image}
                  alt={category.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/20 to-transparent" />
                <div className="absolute top-3.5 left-3.5 rounded-md border border-[#FFBF00]/50 bg-[#111111]/75 px-2.5 py-1 backdrop-blur-md">
                  <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[#FFBF00]">
                    {category.accentCode}
                  </span>
                </div>
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between">
                  <span className="font-mono-tech text-[11px] text-[#EEEEEE]">
                    {category.subProducts.length} Specialized Systems
                  </span>
                </div>
              </Link>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors">
                    <Link to={`/products/${category.slug}`}>{category.title}</Link>
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {category.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {category.subProducts.slice(0, 3).map((sub) => (
                      <span
                        key={sub.id}
                        className="rounded-md border border-[var(--border-metallic)] bg-[var(--bg-primary)]/70 px-2 py-0.5 text-[11px] text-[var(--text-muted)]"
                      >
                        {sub.name}
                      </span>
                    ))}
                    {category.subProducts.length > 3 && (
                      <span className="rounded-md px-2 py-0.5 font-mono-tech text-[11px] text-[var(--accent-text)]">
                        +{category.subProducts.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-6 border-t border-[var(--border-metallic)] pt-4">
                  <Link
                    to={`/products/${category.slug}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-text)] transition-all group-hover:gap-3"
                  >
                    <span>Explore Solution</span>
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
