import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Search } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/products';
import { fetchProductsCatalog } from '../lib/firebase/firestoreService';
import { usePublicCatalog } from '../hooks/usePublicCatalog';
import { CtaSection } from '../components/home/CtaSection';

export const ProductsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const products = usePublicCatalog(fetchProductsCatalog, PRODUCT_CATEGORIES);

  const filtered = products.filter((cat) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      cat.title.toLowerCase().includes(q) ||
      cat.description.toLowerCase().includes(q) ||
      cat.subProducts.some(
        (sub) => sub.name.toLowerCase().includes(q) || sub.summary.toLowerCase().includes(q)
      )
    );
  });

  return (
    <div className="pt-28">
      <section className="relative py-14 overflow-hidden">
        <div className="bg-industrial-grid absolute inset-0 opacity-45 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
                SOLUTIONS CATALOG
              </span>
              <h1 className="mt-3 font-display text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
                Products &amp; <span className="text-gradient-tech">Solutions</span>
              </h1>
              <p className="mt-4 text-base text-[var(--text-secondary)]">
                Explore all six industrial automation verticals and 25+ specialized machinery systems
                designed and built by Innovista Automation.
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter systems (e.g. Ultrasonic, CNC, KBK)..."
                aria-label="Filter products and solutions"
                className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-elevated)] py-3 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          {/* Categories List */}
          <div className="mt-12 space-y-10">
            {filtered.map((category, idx) => (
              <motion.article
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="metallic-card overflow-hidden rounded-3xl"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="relative aspect-[16/10] lg:aspect-auto lg:col-span-5 bg-[#111111]">
                    <img
                      src={category.image}
                      alt={category.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/85 via-transparent to-transparent" />
                    <span className="absolute top-4 left-4 rounded-md border border-[#FFBF00]/50 bg-[#111111]/80 px-3 py-1 font-mono-tech text-[11px] text-[#FFBF00] backdrop-blur-md">
                      {category.accentCode}
                    </span>
                  </div>

                  <div className="p-6 sm:p-8 lg:col-span-7 flex flex-col justify-between">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                        {category.title}
                      </h2>
                      <p className="mt-1 text-sm font-medium text-[var(--accent-text)]">
                        {category.tagline}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {category.description}
                      </p>

                      <div className="mt-6">
                        <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                          Systems Included
                        </h3>
                        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {category.subProducts.map((sub) => (
                            <Link
                              key={sub.id}
                              to={`/products/${category.slug}#${sub.id}`}
                              className="group flex items-center justify-between rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)]/50 px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-all hover:border-[var(--border-accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]"
                            >
                              <span>{sub.name}</span>
                              <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-text)]" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-[var(--border-metallic)] pt-5">
                      <Link
                        to={`/products/${category.slug}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] px-5 py-2.5 text-sm font-semibold text-[#111111]"
                      >
                        <span>View Category Details</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/contact?mode=quote&category=${encodeURIComponent(category.title)}`}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)] transition-colors"
                      >
                        <span>Request Quote</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}

            {filtered.length === 0 && (
              <div className="metallic-card rounded-2xl p-12 text-center">
                <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  No automation systems matched &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-4 rounded-xl bg-[var(--accent-soft)] px-4 py-2 text-sm font-semibold text-[var(--accent-text)]"
                >
                  Clear Filter
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <CtaSection />
    </div>
  );
};

export default ProductsPage;
