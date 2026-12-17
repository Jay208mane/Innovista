import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Cog,
  Cpu,
  Droplets,
  Gauge,
  Menu,
  Move3d,
  Phone,
  Workflow,
  X,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../../data/products';
import { fetchProductsCatalog } from '../../lib/firebase/firestoreService';
import { usePublicCatalog } from '../../hooks/usePublicCatalog';
import { InnovistaLogo } from '../common/InnovistaLogo';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'robotic-automation': <Cpu className="h-4 w-4 shrink-0" />,
  'industrial-washing-machines': <Droplets className="h-4 w-4 shrink-0" />,
  'leakage-testing-rigs': <Gauge className="h-4 w-4 shrink-0" />,
  'conveyor-handling-systems': <Workflow className="h-4 w-4 shrink-0" />,
  'kbk-monorail-gantry-systems': <Move3d className="h-4 w-4 shrink-0" />,
  'customized-industrial-automation': <Cog className="h-4 w-4 shrink-0" />,
};

interface NavItem {
  label: string;
  to: string;
  hasDropdown?: boolean;
}

const NAV_LINKS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Products & Solutions', to: '/products', hasDropdown: true },
  { label: 'Industries', to: '/industries' },
  { label: 'Projects / Our Work', to: '/projects' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact Us', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const categories = usePublicCatalog(fetchProductsCatalog, PRODUCT_CATEGORIES);

  const [scrolled, setScrolled] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [mobileActiveCategory, setMobileActiveCategory] = useState<string | null>(null);

  const dropdownWrapperRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const activeCategory = activeCategorySlug
    ? categories.find((cat) => cat.slug === activeCategorySlug) ?? null
    : null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setProductsOpen(false);
    setActiveCategorySlug(null);
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!productsOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownWrapperRef.current &&
        !dropdownWrapperRef.current.contains(event.target as Node)
      ) {
        setProductsOpen(false);
        setActiveCategorySlug(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProductsOpen(false);
        setActiveCategorySlug(null);
        triggerButtonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [productsOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openDropdown = () => {
    clearCloseTimer();
    setProductsOpen(true);
  };

  const scheduleCloseDropdown = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setProductsOpen(false);
      setActiveCategorySlug(null);
    }, 180);
  };

  const handleProductsTriggerClick = () => {
    clearCloseTimer();
    if (productsOpen) {
      setProductsOpen(false);
      setActiveCategorySlug(null);
    } else {
      setProductsOpen(true);
      setActiveCategorySlug(null);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-[72px] transition-[background-color,border-color,backdrop-filter,box-shadow] duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-xl border-b border-[var(--border-metallic)] shadow-[0_6px_24px_-12px_rgba(17,17,17,0.12)]'
          : 'bg-white/85 backdrop-blur-md border-b border-[var(--border-metallic)]/60'
      }`}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-2 lg:px-8 xl:gap-4">
        {/* LEFT: Official Innovista Automation Logo */}
        <Link
          to="/"
          aria-label="Innovista Automation Home"
          className="shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
        >
          <InnovistaLogo size="navbar" />
        </Link>

        {/* CENTER: Desktop Navigation */}
        <nav
          className="hidden items-center justify-center gap-0 lg:flex xl:gap-1.5"
          aria-label="Main Navigation"
        >
          {NAV_LINKS.map((item) => {
            if (item.hasDropdown) {
              const isProductsActive = location.pathname.startsWith('/products');
              return (
                <div
                  key={item.to}
                  ref={dropdownWrapperRef}
                  className="relative flex items-center"
                  onMouseEnter={openDropdown}
                  onMouseLeave={scheduleCloseDropdown}
                >
                  <button
                    ref={triggerButtonRef}
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={productsOpen}
                    onClick={handleProductsTriggerClick}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        openDropdown();
                      }
                    }}
                    className={`relative inline-flex items-center gap-1 rounded-lg px-1 py-2 text-[13px] font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] xl:px-3 xl:text-sm ${
                      isProductsActive || productsOpen
                        ? 'text-[var(--text-primary)] bg-[var(--accent-soft)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        productsOpen ? 'rotate-180 text-[var(--accent-text)]' : ''
                      }`}
                    />
                    {isProductsActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0.5 left-3 right-3 h-[2px] rounded-full bg-[var(--accent-primary)]"
                      />
                    )}
                  </button>

                  {/* COMPACT TWO-LEVEL CASCADING DROPDOWN */}
                  <AnimatePresence>
                    {productsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                        onMouseEnter={clearCloseTimer}
                        onMouseLeave={scheduleCloseDropdown}
                        role="menu"
                        aria-label="Products & Solutions Categories"
                        className="absolute left-0 top-full z-[60] pt-2.5 flex items-start"
                      >
                        {/* LEVEL 1: Six Main Categories Only */}
                        <div className="w-[275px] rounded-2xl border border-[var(--border-metallic)] bg-white/98 p-2 shadow-[0_20px_48px_-12px_rgba(17,17,17,0.14)] backdrop-blur-xl">
                          <div className="mb-1.5 flex items-center justify-between px-2.5 py-1 border-b border-[var(--border-metallic)]">
                            <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                              Categories
                            </span>
                            <Link
                              to="/products"
                              className="text-[11px] font-semibold text-[var(--accent-text)] hover:text-[var(--text-primary)] hover:underline"
                            >
                              View All
                            </Link>
                          </div>

                          <ul className="space-y-0.5">
                            {categories.map((category) => {
                              const isSelected = activeCategorySlug === category.slug;
                              return (
                                <li key={category.id}>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    aria-haspopup="menu"
                                    aria-expanded={isSelected}
                                    onMouseEnter={() => {
                                      clearCloseTimer();
                                      setActiveCategorySlug(category.slug);
                                    }}
                                    onFocus={() => setActiveCategorySlug(category.slug)}
                                    onClick={() => navigate(`/products/${category.slug}`)}
                                    className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-all duration-150 ${
                                      isSelected
                                        ? 'bg-[var(--accent-soft)] text-[var(--text-primary)] border border-[var(--border-accent)]'
                                        : 'border border-transparent text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--accent-text)]'
                                    }`}
                                  >
                                    <span className="flex items-center gap-2.5 min-w-0">
                                      <span
                                        className={
                                          isSelected ? 'text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'
                                        }
                                      >
                                        {CATEGORY_ICONS[category.slug]}
                                      </span>
                                      <span className="truncate">{category.title}</span>
                                    </span>
                                    <ChevronRight
                                      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                                        isSelected
                                          ? 'translate-x-0.5 text-[var(--accent-text)]'
                                          : 'text-[var(--text-secondary)]'
                                      }`}
                                    />
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>

                        {/* LEVEL 2: Subproducts for Selected Category Only */}
                        <AnimatePresence mode="wait">
                          {activeCategory && (
                            <motion.div
                              key={activeCategory.slug}
                              initial={{ opacity: 0, x: -6 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -6 }}
                              transition={{ duration: 0.16, ease: 'easeOut' }}
                              onMouseEnter={clearCloseTimer}
                              className="pl-2"
                            >
                              <div className="w-[295px] rounded-2xl border border-[var(--border-metallic)] bg-white/98 p-2.5 shadow-[0_20px_48px_-12px_rgba(17,17,17,0.14)] backdrop-blur-xl">
                                <div className="mb-2 flex items-center justify-between border-b border-[var(--border-metallic)] px-2.5 pb-2">
                                  <span className="font-display text-xs font-bold text-[var(--text-primary)] truncate">
                                    {activeCategory.title}
                                  </span>
                                  <Link
                                    to={`/products/${activeCategory.slug}`}
                                    className="shrink-0 text-[11px] font-semibold text-[var(--accent-text)] hover:text-[var(--text-primary)] hover:underline"
                                  >
                                    Explore &rarr;
                                  </Link>
                                </div>

                                <ul className="space-y-0.5" role="menu" aria-label={activeCategory.title}>
                                  {activeCategory.subProducts.map((sub) => (
                                    <li key={sub.id}>
                                      <Link
                                        to={`/products/${activeCategory.slug}#${sub.id}`}
                                        role="menuitem"
                                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13px] text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--accent-soft)] hover:text-[var(--text-primary)]"
                                      >
                                        <span>{sub.name}</span>
                                        <ArrowRight className="h-3 w-3 shrink-0 text-[var(--accent-text)] opacity-75" />
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative rounded-lg px-1 py-2 text-[13px] font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] xl:px-3 xl:text-sm ${
                    isActive
                      ? 'text-[var(--text-primary)] bg-[var(--accent-soft)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0.5 left-3 right-3 h-[2px] rounded-full bg-[var(--accent-primary)]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* RIGHT: Get a Quote CTA & Mobile Menu Button (No Theme Toggle) */}
        <div className="flex shrink-0 items-center gap-2.5 lg:gap-1.5 xl:gap-2.5">
          <a
            href="tel:+919604609618"
            aria-label="Call Innovista Automation at +91 9604 609 618"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] lg:inline-flex lg:px-1 lg:text-[11px] xl:px-2 xl:text-xs"
          >
            <Phone className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
            <span>+91 9604 609 618</span>
          </a>
          <Link
            to="/contact?mode=quote"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#111111] shadow-sm transition-all duration-200 hover:brightness-105 hover:shadow-[0_8px_22px_rgba(255,191,0,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] lg:px-3 xl:px-4"
          >
            <span>Get a Quote</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close mobile menu' : 'Open mobile menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-secondary)] text-[var(--text-primary)] lg:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE & TABLET SLIDE-DOWN MENU */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="lg:hidden overflow-hidden border-t border-[var(--border-metallic)] bg-white/98 backdrop-blur-xl shadow-xl"
          >
            <div className="max-h-[calc(100vh-72px)] overflow-y-auto px-4 py-4 space-y-1.5">
              {NAV_LINKS.map((item) => {
                if (item.hasDropdown) {
                  return (
                    <div
                      key={item.to}
                      className="rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-secondary)]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setMobileProductsOpen((prev) => !prev);
                          if (mobileProductsOpen) setMobileActiveCategory(null);
                        }}
                        aria-expanded={mobileProductsOpen}
                        className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-[var(--text-primary)]"
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            mobileProductsOpen ? 'rotate-180 text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'
                          }`}
                        />
                      </button>

                      {mobileProductsOpen && (
                        <div className="border-t border-[var(--border-metallic)] px-2.5 py-2.5 space-y-1">
                          <Link
                            to="/products"
                            className="block rounded-lg px-3 py-2 text-xs font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-soft)]"
                          >
                            View All Products &amp; Solutions &rarr;
                          </Link>

                          {categories.map((category) => {
                            const isCatExpanded = mobileActiveCategory === category.slug;
                            return (
                              <div
                                key={category.id}
                                className="rounded-lg border border-[var(--border-metallic)]/80 bg-white"
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMobileActiveCategory(isCatExpanded ? null : category.slug)
                                  }
                                  aria-expanded={isCatExpanded}
                                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                                    isCatExpanded
                                      ? 'text-[var(--text-primary)] bg-[var(--accent-soft)]'
                                      : 'text-[var(--text-primary)]'
                                  }`}
                                >
                                  <span className="flex items-center gap-2">
                                    <span className="text-[var(--accent-text)]">
                                      {CATEGORY_ICONS[category.slug]}
                                    </span>
                                    <span>{category.title}</span>
                                  </span>
                                  <ChevronRight
                                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                      isCatExpanded ? 'rotate-90 text-[var(--accent-text)]' : 'text-[var(--text-secondary)]'
                                    }`}
                                  />
                                </button>

                                {isCatExpanded && (
                                  <div className="border-t border-[var(--border-metallic)] px-3 py-2 space-y-1">
                                    <Link
                                      to={`/products/${category.slug}`}
                                      className="block py-1 text-[11px] font-semibold text-[var(--accent-text)]"
                                    >
                                      Overview: {category.title} &rarr;
                                    </Link>
                                    {category.subProducts.map((sub) => (
                                      <Link
                                        key={sub.id}
                                        to={`/products/${category.slug}#${sub.id}`}
                                        className="block py-1 pl-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                      >
                                        {sub.name}
                                      </Link>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `block rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                );
              })}

              <a
                href="tel:+919604609618"
                aria-label="Call Innovista Automation at +91 9604 609 618"
                className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-secondary)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-soft)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              >
                <Phone className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                <span>+91 9604 609 618</span>
              </a>

              <div className="pt-2">
                <Link
                  to="/contact?mode=quote"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] px-4 py-3 text-sm font-semibold text-[#111111]"
                >
                  <span>Get a Quote</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
