import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Expand, X } from 'lucide-react';
import { GALLERY_ITEMS, type GalleryItem } from '../data/gallery';
import { fetchGalleryCatalog } from '../lib/firebase/firestoreService';
import { usePublicCatalog } from '../hooks/usePublicCatalog';
import { CtaSection } from '../components/home/CtaSection';

export const GalleryPage: React.FC = () => {
  const [filter, setFilter] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const items = usePublicCatalog(fetchGalleryCatalog, GALLERY_ITEMS);

  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  const visibleItems =
    filter === 'All' ? items : items.filter((i) => i.category === filter);

  return (
    <div className="pt-28">
      <section className="relative py-14 overflow-hidden">
        <div className="bg-industrial-grid absolute inset-0 opacity-45 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
              VISUAL ARCHIVE
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
              Machinery &amp; Plant <span className="text-gradient-tech">Gallery</span>
            </h1>
            <p className="mt-4 text-base text-[var(--text-secondary)]">
              Visual showcase of robotic cells, industrial washing cabinets, leakage testing rigs,
              conveyor handling lines, KBK monorail structures, and custom SPM engineering.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  filter === cat
                    ? 'bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-[#111111] shadow-md'
                    : 'border border-[var(--border-metallic)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-accent)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="group metallic-card overflow-hidden rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#111111]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/90 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-md border border-[#FFBF00]/50 bg-[#111111]/75 px-2.5 py-1 font-mono-tech text-[10px] text-[#FFBF00]">
                    {item.unitTag}
                  </span>
                  <span className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-lg bg-[#111111]/80 text-[#FFBF00] opacity-0 transition-opacity group-hover:opacity-100">
                    <Expand className="h-4 w-4" />
                  </span>
                </div>
                <div className="p-5">
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--accent-text)]">
                    {item.category}
                  </span>
                  <h2 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    {item.caption}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/90 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[var(--border-accent)] bg-[var(--bg-elevated)] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111]/80 text-white hover:text-[#FFBF00]"
              >
                <X className="h-5 w-5" />
              </button>
              <img
                src={lightboxItem.image}
                alt={lightboxItem.title}
                className="aspect-[16/9] w-full object-cover bg-[#111111]"
              />
              <div className="p-6">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[var(--accent-text)]">
                  {lightboxItem.category} • {lightboxItem.unitTag}
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                  {lightboxItem.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{lightboxItem.caption}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <CtaSection />
    </div>
  );
};

export default GalleryPage;
