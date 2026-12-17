import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Linkedin, Mail, Navigation, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../../data/company';
import { PRODUCT_CATEGORIES } from '../../data/products';
import { fetchProductsCatalog } from '../../lib/firebase/firestoreService';
import { usePublicCatalog } from '../../hooks/usePublicCatalog';
import { useWebsiteSettings } from '../../hooks/useWebsiteSettings';
import { InnovistaLogo } from '../common/InnovistaLogo';

export const Footer: React.FC = () => {
  const categories = usePublicCatalog(fetchProductsCatalog, PRODUCT_CATEGORIES);
  const websiteSettings = useWebsiteSettings();

  return (
    <footer className="relative border-t border-[var(--border-metallic)] bg-[var(--bg-secondary)]">
      <div className="bg-industrial-grid absolute inset-0 opacity-40 pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Company Information */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-block">
              <InnovistaLogo size="footer" />
            </Link>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Established in 2008 in Kolhapur, Innovista Automation engineers industrial robotics,
              aqueous component washers, leakage testing rigs, conveyors, KBK monorails, and
              turnkey Special Purpose Machines.
            </p>
            <div className="flex items-center gap-3">
              <a
                href={COMPANY_INFO.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Innovista Automation LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-all hover:border-[var(--border-accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-text)]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-text)]">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Us', to: '/about' },
                { label: 'Products & Solutions', to: '/products' },
                { label: 'Industries', to: '/industries' },
                { label: 'Projects / Our Work', to: '/projects' },
                { label: 'Gallery', to: '/gallery' },
                { label: 'Contact Us', to: '/contact' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* All Six Product Categories */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-text)]">
              Solutions
            </h4>
            <ul className="space-y-2.5 text-sm">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/products/${category.slug}`}
                    className="group inline-flex items-center gap-1.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-text)]"
                  >
                    <span>{category.title}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-text)]">
              Contact
            </h4>
            <div className="space-y-3 text-sm text-[var(--text-secondary)]">
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                <div className="flex flex-wrap gap-x-2 text-xs">
                  {websiteSettings.phones.map((phone, idx) => (
                    <React.Fragment key={phone}>
                      <a
                        href={`tel:${phone.replace(/\s+/g, '')}`}
                        className="hover:text-[var(--accent-text)] transition-colors"
                      >
                        {phone}
                      </a>
                      {idx === 0 && <span className="text-[var(--text-muted)]">/</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[var(--accent-text)]" />
                <a
                  href={`mailto:${websiteSettings.email}`}
                  className="text-xs hover:text-[var(--accent-text)] transition-colors"
                >
                  {websiteSettings.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        <section
          aria-labelledby="footer-location-heading"
          className="mt-12 border-t border-[var(--border-metallic)] pt-10"
        >
          <div className="mb-6">
            <h3
              id="footer-location-heading"
              className="font-display text-2xl font-bold text-[var(--text-primary)]"
            >
              Visit Our Location
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Innovista Automation · Shiroli MIDC, Kolhapur, Maharashtra, India
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {websiteSettings.units.map((unit) => {
              const directionsDestination =
                unit.name === 'Registered Office / Unit 1'
                  ? 'Q72G+467, Shiroli, Maharashtra 416122, India'
                  : unit.address;
              const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                directionsDestination
              )}`;
              const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(
                directionsDestination
              )}&output=embed`;

              return (
                <article
                  key={unit.name}
                  className="rounded-2xl border border-[var(--border-metallic)] bg-[var(--bg-elevated)] p-4 sm:p-5"
                >
                  <h4 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {unit.name}
                  </h4>
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block text-sm leading-relaxed text-[var(--text-secondary)] underline decoration-[var(--border-accent)] underline-offset-4 transition-colors hover:text-[var(--accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    {unit.address}
                  </a>

                  <div className="relative mt-4 w-full max-w-full overflow-hidden rounded-xl border border-[var(--border-metallic)]">
                    <iframe
                      src={mapUrl}
                      title={`Google Maps showing ${unit.name}, Innovista Automation`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="block h-[230px] w-full max-w-full border-0 sm:h-[320px]"
                    />
                  </div>

                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Get directions to ${unit.name}, Innovista Automation`}
                    className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-3 text-sm font-semibold text-[#111111] transition-colors hover:bg-[var(--accent-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-text)] focus-visible:ring-offset-2"
                  >
                    <Navigation className="h-4 w-4" />
                    <span>Get Directions</span>
                  </a>
                </article>
              );
            })}
          </div>
        </section>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--border-metallic)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {COMPANY_INFO.name}. All rights reserved.
          </p>
          <p className="font-mono-tech text-[11px] tracking-wider uppercase">
            MIDC Shiroli, Kolhapur • Maharashtra, India
          </p>
        </div>
      </div>
    </footer>
  );
};
