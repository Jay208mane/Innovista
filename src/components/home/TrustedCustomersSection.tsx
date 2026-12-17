import React from 'react';

const CUSTOMERS = [
  { name: 'KOEL', logo: '/images/customers/koel.png' },
  {
    name: 'Cipla',
    logo: '/images/customers/cipla.png',
  },
  { name: 'BFW (Bharat Fritz Werner)', logo: '/images/customers/bfw.png' },
  { name: 'Ratna Udyog', logo: '/images/customers/ratna-udyog.png' },
  { name: 'Menon Group', logo: '/images/customers/customer-05.png' },
  { name: 'Galaxy-Tajmac', logo: '/images/customers/galaxy-tajmac.png' },
  {
    name: 'KPT',
    logo: '/images/customers/kpt.png',
  },
  { name: 'ACR Machining Pvt Ltd', logo: '/images/customers/acr.png' },
  { name: 'Maschio Gaspardo', logo: '/images/customers/machino-gasprado.png' },
  { name: 'Ghatge Patil Industries', logo: '/images/customers/ghatge-patil.png' },
];

export const TrustedCustomersSection: React.FC = () => (
  <section className="border-y border-[var(--border-metallic)] bg-[var(--bg-secondary)] py-16 md:py-20">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
          CUSTOMER RELATIONSHIPS
        </span>
        <h2 className="mt-3 font-display text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Trusted by <span className="text-gradient-tech">Industry Leaders</span>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
          Building long-term partnerships through precision engineering and reliable automation solutions.
        </p>
      </div>

      <div className="trusted-customer-marquee overflow-hidden" aria-label="Customer logos">
        <div className="trusted-logo-track flex w-max">
          {[false, true].map((isDuplicate) => (
            <ul
              key={isDuplicate ? 'duplicate' : 'primary'}
              className="trusted-logo-group flex shrink-0 items-center gap-4 pr-4 sm:gap-6 sm:pr-6 md:gap-8 md:pr-8"
              aria-hidden={isDuplicate}
            >
              {CUSTOMERS.map((customer) => (
                <li key={customer.name}>
                  <div className="trusted-customer-card flex h-24 w-[142px] items-center justify-center rounded-xl border border-[var(--border-metallic)] bg-white px-3 transition duration-200 hover:-translate-y-1 hover:border-[var(--border-accent)] hover:shadow-[var(--card-shadow)] sm:h-28 sm:w-[172px] sm:px-4 md:w-[188px]">
                    <img
                      src={customer.logo}
                      alt={isDuplicate ? '' : `${customer.name} logo`}
                      aria-hidden={isDuplicate}
                      loading="lazy"
                      decoding="async"
                      className="max-h-12 max-w-full object-contain sm:max-h-14"
                    />
                  </div>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  </section>
);
