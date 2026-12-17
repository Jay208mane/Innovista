import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/products';
import { INDUSTRIES } from '../data/industries';
import { fetchProductsCatalog, fetchIndustriesCatalog } from '../lib/firebase/firestoreService';
import { usePublicCatalog } from '../hooks/usePublicCatalog';
import {
  submitContactEnquiry,
  submitQuoteRequest,
} from '../lib/firebase/firestoreService';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';

type FormTab = 'quote' | 'contact';

const EMPTY_CONTACT_FORM = {
  fullName: '',
  companyName: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

function getFirebaseErrorDetails(error: unknown): { code: string; message: string } {
  if (error instanceof Error) {
    const code =
      'code' in error && typeof error.code === 'string'
        ? error.code
        : 'unknown';
    return { code, message: error.message };
  }
  return { code: 'unknown', message: String(error) };
}

function getEnquiryErrorMessage(error: unknown): string {
  const { code, message } = getFirebaseErrorDetails(error);
  if (code === 'permission-denied') {
    return 'We could not save your enquiry. Please try again later or contact our team directly.';
  }
  if (code === 'unavailable' || code === 'deadline-exceeded') {
    return 'The enquiry service is temporarily unavailable. Please try again shortly.';
  }
  if (code === 'unknown' && error instanceof Error) {
    return message;
  }
  return 'We could not submit your enquiry. Please check your details and try again.';
}

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const websiteSettings = useWebsiteSettings();
  const productCategories = usePublicCatalog(fetchProductsCatalog, PRODUCT_CATEGORIES);
  const industries = usePublicCatalog(fetchIndustriesCatalog, INDUSTRIES);
  const initialMode: FormTab = searchParams.get('mode') === 'quote' ? 'quote' : 'contact';
  const [activeTab, setActiveTab] = useState<FormTab>(initialMode);
  const [submitting, setSubmitting] = useState(false);
  const submissionInProgress = useRef(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [contactForm, setContactForm] = useState(EMPTY_CONTACT_FORM);

  const [quoteForm, setQuoteForm] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    industry: searchParams.get('industry') || INDUSTRIES[0].name,
    productCategory: searchParams.get('category') || PRODUCT_CATEGORIES[0].title,
    subSolution: searchParams.get('sub') || '',
    targetCycleTime: '',
    projectSummary: '',
  });

  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'quote') setActiveTab('quote');
    const cat = searchParams.get('category');
    const sub = searchParams.get('sub');
    const ind = searchParams.get('industry');
    if (cat || sub || ind) {
      setQuoteForm((prev) => ({
        ...prev,
        productCategory: cat || prev.productCategory,
        subSolution: sub || prev.subSolution,
        industry: ind || prev.industry,
      }));
    }
  }, [searchParams]);

  useEffect(() => {
    if (!successVisible) return;
    const timeout = window.setTimeout(() => setSuccessVisible(false), 3500);
    return () => window.clearTimeout(timeout);
  }, [successVisible]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submissionInProgress.current) return;
    submissionInProgress.current = true;
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessVisible(false);
    try {
      await submitContactEnquiry(contactForm);
      setSuccessVisible(true);
      setContactForm(EMPTY_CONTACT_FORM);
    } catch (err) {
      const details = getFirebaseErrorDetails(err);
      console.error('[General Enquiry] Firestore submission failed', details);
      setErrorMsg(getEnquiryErrorMessage(err));
    } finally {
      submissionInProgress.current = false;
      setSubmitting(false);
    }
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submissionInProgress.current) return;
    submissionInProgress.current = true;
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessVisible(false);
    try {
      await submitQuoteRequest(quoteForm);
      setSuccessVisible(true);
      setQuoteForm((prev) => ({
        ...prev,
        fullName: '',
        companyName: '',
        email: '',
        phone: '',
        subSolution: '',
        targetCycleTime: '',
        projectSummary: '',
      }));
    } catch (err) {
      const details = getFirebaseErrorDetails(err);
      console.error('[Quote Request] Firestore submission failed', details);
      setErrorMsg(getEnquiryErrorMessage(err));
    } finally {
      submissionInProgress.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-24">
      {successVisible && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[100] max-w-[calc(100vw-2.5rem)] rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-900 shadow-lg"
        >
          Message sent successfully!
        </div>
      )}
      <section className="relative py-12 overflow-hidden">
        <div className="bg-industrial-grid absolute inset-0 opacity-45 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-text)]">
              CONNECT WITH ENGINEERING
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold text-[var(--text-primary)] sm:text-5xl">
              Contact Us &amp; <span className="text-gradient-tech">Request a Quote</span>
            </h1>
            <p className="mt-4 text-base text-[var(--text-secondary)]">
              Speak directly with our Kolhapur automation team or prepare a technical Request for
              Quotation (RFQ).
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left: Direct Contact Details */}
            <div className="lg:col-span-5 space-y-6">
              <div className="hud-corners metallic-card rounded-2xl p-6 space-y-5">
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  Innovista Automation — Kolhapur
                </h2>

                <div className="space-y-4 text-sm text-[var(--text-secondary)]">
                  {websiteSettings.units.map((unit) => (
                    <div key={unit.name} className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-text)]" />
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">{unit.name}</p>
                        <p className="mt-0.5 text-xs leading-relaxed">{unit.address}</p>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-start gap-3 pt-2 border-t border-[var(--border-metallic)]">
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-text)]" />
                    <div className="space-y-1">
                      <p className="font-semibold text-[var(--text-primary)]">Direct Telephone</p>
                      <div className="flex flex-wrap gap-3 text-xs">
                        {websiteSettings.phones.map((p) => (
                          <a
                            key={p}
                            href={`tel:${p.replace(/\s+/g, '')}`}
                            className="text-[var(--accent-text)] hover:underline"
                          >
                            {p}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-text)]" />
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">Email Engineering</p>
                      <a
                        href={`mailto:${websiteSettings.email}`}
                        className="text-xs text-[var(--accent-text)] hover:underline"
                      >
                        {websiteSettings.email}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Right: Forms */}
            <div className="lg:col-span-7">
              <div className="metallic-card rounded-3xl p-6 sm:p-8">
                {/* Tab Switcher */}
                <div className="flex rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('quote');
                      setSuccessVisible(false);
                    }}
                    className={`min-h-11 flex-1 rounded-lg px-2 py-2.5 text-sm font-semibold transition-all ${
                      activeTab === 'quote'
                        ? 'bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-[#111111] shadow'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Request a Quote (RFQ)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('contact');
                      setSuccessVisible(false);
                    }}
                    className={`min-h-11 flex-1 rounded-lg px-2 py-2.5 text-sm font-semibold transition-all ${
                      activeTab === 'contact'
                        ? 'bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-[#111111] shadow'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    General Enquiry
                  </button>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-red-700"
                  >
                    {errorMsg}
                  </div>
                )}

                {activeTab === 'quote' ? (
                  <form onSubmit={handleQuoteSubmit} className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Full Name *
                        </label>
                        <input
                          required
                          type="text"
                          value={quoteForm.fullName}
                          onChange={(e) => setQuoteForm({ ...quoteForm, fullName: e.target.value })}
                          placeholder="Your name"
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Company Name *
                        </label>
                        <input
                          required
                          type="text"
                          value={quoteForm.companyName}
                          onChange={(e) =>
                            setQuoteForm({ ...quoteForm, companyName: e.target.value })
                          }
                          placeholder="Manufacturing company"
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Work Email *
                        </label>
                        <input
                          required
                          type="email"
                          value={quoteForm.email}
                          onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                          placeholder="name@company.com"
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          required
                          type="tel"
                          value={quoteForm.phone}
                          onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                          placeholder="+91 ..."
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Solution Category *
                        </label>
                        <select
                          value={quoteForm.productCategory}
                          onChange={(e) =>
                            setQuoteForm({ ...quoteForm, productCategory: e.target.value })
                          }
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        >
                          {productCategories.map((c) => (
                            <option key={c.id} value={c.title}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Industry Sector *
                        </label>
                        <select
                          value={quoteForm.industry}
                          onChange={(e) => setQuoteForm({ ...quoteForm, industry: e.target.value })}
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        >
                          {industries.map((i) => (
                            <option key={i.id} value={i.name}>
                              {i.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Specific Machine / Sub-System
                        </label>
                        <input
                          type="text"
                          value={quoteForm.subSolution}
                          onChange={(e) =>
                            setQuoteForm({ ...quoteForm, subSolution: e.target.value })
                          }
                          placeholder="e.g. CNC Auto Loading, Ultrasonic Washer"
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Target Cycle Time / Output
                        </label>
                        <input
                          type="text"
                          value={quoteForm.targetCycleTime}
                          onChange={(e) =>
                            setQuoteForm({ ...quoteForm, targetCycleTime: e.target.value })
                          }
                          placeholder="e.g. 25 sec/part or 120 parts/hr"
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                        Project Requirements &amp; Component Details *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={quoteForm.projectSummary}
                        onChange={(e) =>
                          setQuoteForm({ ...quoteForm, projectSummary: e.target.value })
                        }
                        placeholder="Describe part dimensions, payload, process steps, or plant layout constraints..."
                        className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] px-6 py-3.5 text-sm font-semibold text-[#111111] shadow-lg transition-all hover:brightness-105 disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      <span>{submitting ? 'Submitting RFQ...' : 'Submit Quote Request'}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Full Name *
                        </label>
                        <input
                          required
                          type="text"
                          value={contactForm.fullName}
                          onChange={(e) =>
                            setContactForm({ ...contactForm, fullName: e.target.value })
                          }
                          placeholder="Your name"
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Company Name *
                        </label>
                        <input
                          required
                          type="text"
                          value={contactForm.companyName}
                          onChange={(e) =>
                            setContactForm({ ...contactForm, companyName: e.target.value })
                          }
                          placeholder="Company name"
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Email Address *
                        </label>
                        <input
                          required
                          type="email"
                          value={contactForm.email}
                          onChange={(e) =>
                            setContactForm({ ...contactForm, email: e.target.value })
                          }
                          placeholder="name@company.com"
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          required
                          type="tel"
                          value={contactForm.phone}
                          onChange={(e) =>
                            setContactForm({ ...contactForm, phone: e.target.value })
                          }
                          placeholder="+91 ..."
                          className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                        Subject *
                      </label>
                      <input
                        required
                        type="text"
                        value={contactForm.subject}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, subject: e.target.value })
                        }
                        placeholder="Plant visit, consultation, or service inquiry"
                        className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                        Message *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={contactForm.message}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, message: e.target.value })
                        }
                        placeholder="How can our engineering team assist you?"
                        className="w-full rounded-xl border border-[var(--border-metallic)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] px-6 py-3.5 text-sm font-semibold text-[#111111] shadow-lg transition-all hover:brightness-105 disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      <span>{submitting ? 'Validating Enquiry...' : 'Send Enquiry'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
