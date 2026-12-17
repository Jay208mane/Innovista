import React, { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Cpu } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/products';
import { fetchProductsCatalog } from '../lib/firebase/firestoreService';
import { usePublicCatalog } from '../hooks/usePublicCatalog';
import { CtaSection } from '../components/home/CtaSection';

export const ProductDetailPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const location = useLocation();
  const categories = usePublicCatalog(fetchProductsCatalog, PRODUCT_CATEGORIES);
  const category = categories.find((item) => item.slug === categorySlug);

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      }
    }
  }, [categories, location.hash, categorySlug]);

  if (!category) {
    return (
      <div className="pt-36 pb-24 text-center px-4">
        <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
          Product Category Not Found
        </h1>
        <p className="mt-3 text-[var(--text-secondary)]">
          The requested automation category could not be located.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold text-[#111111]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Products &amp; Solutions</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-28">
      {/* Category Hero */}
      <section className="relative py-12 overflow-hidden">
        <div className="bg-industrial-grid absolute inset-0 opacity-45 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Products &amp; Solutions</span>
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-5"
            >
              <span className="inline-block rounded-md border border-[var(--border-accent)] bg-[var(--accent-soft)] px-3 py-1 font-mono-tech text-[11px] font-semibold tracking-[0.2em] text-[var(--accent-text)]">
                {category.accentCode}
              </span>
              <h1 className="font-display text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
                {category.title}
              </h1>
              <p className="text-lg font-medium text-[var(--accent-text)]">{category.tagline}</p>
              <p className="text-base leading-relaxed text-[var(--text-secondary)]">
                {category.description}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to={`/contact?mode=quote&category=${encodeURIComponent(category.title)}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] px-6 py-3 text-sm font-semibold text-[#111111] shadow-lg"
                >
                  <span>Request Quote for {category.shortTitle}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6"
            >
              <div className="hud-corners overflow-hidden rounded-2xl border border-[var(--border-metallic)] bg-[#111111] shadow-2xl">
                <img
                  src={category.image}
                  alt={category.title}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </motion.div>
          </div>

          {/* Technical Parameters Grid */}
          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {category.keySpecs.map((spec) => (
              <div key={spec.label} className="metallic-card rounded-xl p-5">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  {spec.label}
                </span>
                <p className="mt-1.5 font-display text-base font-bold text-[var(--text-primary)]">
                  {spec.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sub-Products Breakdown */}
      <section className="border-t border-[var(--border-metallic)] bg-[var(--bg-secondary)]/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
              SUB-SYSTEMS ARCHITECTURE
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
              {category.title} <span className="text-gradient-tech">Configurations</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {category.subProducts.map((sub) => {
              const isHighlighted = location.hash === `#${sub.id}`;
              return (
                <article
                  key={sub.id}
                  id={sub.id}
                  className={`metallic-card rounded-2xl p-6 sm:p-7 transition-all ${
                    isHighlighted ? 'ring-2 ring-[var(--accent-primary)]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-glow)] text-[var(--accent-text)]">
                        <Cpu className="h-5 w-5" />
                      </span>
                      <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                        {sub.name}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {sub.summary}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-[var(--border-metallic)] pt-4">
                    {sub.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--text-muted)]"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 pt-2">
                    <Link
                      to={`/contact?mode=quote&category=${encodeURIComponent(
                        category.title
                      )}&sub=${encodeURIComponent(sub.name)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-text)] hover:underline"
                    >
                      <span>Enquire about {sub.name}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Other Categories Switcher */}
          <div className="mt-16 border-t border-[var(--border-metallic)] pt-10">
            <h3 className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[var(--text-muted)] mb-4">
              Explore Other Product Categories
            </h3>
            <div className="flex flex-wrap gap-3">
              {categories.filter((c) => c.slug !== category.slug).map((other) => (
                <Link
                  key={other.id}
                  to={`/products/${other.slug}`}
                  className="rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--border-accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]"
                >
                  {other.title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaSection />
    </div>
  );
};

export default ProductDetailPage;
