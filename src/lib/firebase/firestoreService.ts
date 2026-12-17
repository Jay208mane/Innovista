import { addDoc, collection, doc, getDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { getFirebaseServices } from './firebaseConfig';
import { PRODUCT_CATEGORIES, type ProductCategory } from '../../data/products';
import { PROJECTS, type ProjectItem } from '../../data/projects';
import { GALLERY_ITEMS, type GalleryItem } from '../../data/gallery';
import { INDUSTRIES, type IndustryItem } from '../../data/industries';

export const FIRESTORE_COLLECTIONS = {
  contactEnquiries: 'contactEnquiries',
  quoteRequests: 'quoteRequests',
  publicSiteSettings: 'publicSiteSettings',
  products: 'products',
  projects: 'projects',
  industries: 'industries',
  gallery: 'galleryItems',
} as const;

export interface ContactEnquiryPayload {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export interface QuoteRequestPayload {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  industry: string;
  productCategory: string;
  subSolution?: string;
  targetCycleTime?: string;
  projectSummary: string;
}

export interface PublicSiteSettings {
  email?: string;
  phone?: string;
  address?: string;
}

export interface SubmissionResult<T> {
  persistedToFirebase: true;
  mode: 'firebase';
  submittedAtIso: string;
  payload: T;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item: unknown) => typeof item === 'string');
}

function normalizeRequiredField(value: string, label: string, maxLength: number): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error(`${label} is required.`);
  }
  if (trimmed.length > maxLength) {
    throw new Error(`${label} must be ${maxLength} characters or fewer.`);
  }
  return trimmed;
}

function normalizeOptionalField(value: string | undefined, label: string, maxLength: number): string {
  const trimmed = (value ?? '').trim();
  if (trimmed.length > maxLength) {
    throw new Error(`${label} must be ${maxLength} characters or fewer.`);
  }
  return trimmed;
}

function normalizeEmail(value: string, label: string): string {
  const email = normalizeRequiredField(value, label, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error(`${label} must be a valid email address.`);
  }
  return email;
}

export async function submitContactEnquiry(
  payload: ContactEnquiryPayload
): Promise<SubmissionResult<ContactEnquiryPayload>> {
  const { configured, db } = getFirebaseServices();
  if (!configured || !db) {
    throw new Error('Firebase Firestore is not configured. The enquiry was not submitted.');
  }

  const sanitized: ContactEnquiryPayload = {
    fullName: normalizeRequiredField(payload.fullName, 'Full name', 120),
    companyName: normalizeRequiredField(payload.companyName, 'Company name', 160),
    email: normalizeEmail(payload.email, 'Email address'),
    phone: normalizeRequiredField(payload.phone, 'Phone number', 40),
    subject: normalizeRequiredField(payload.subject, 'Subject', 160),
    message: normalizeRequiredField(payload.message, 'Message', 10000),
  };

  const submittedAtIso = new Date().toISOString();
  await addDoc(collection(db, FIRESTORE_COLLECTIONS.contactEnquiries), {
    ...sanitized,
    status: 'new',
    createdAt: serverTimestamp(),
  });

  return {
    persistedToFirebase: true,
    mode: 'firebase',
    submittedAtIso,
    payload: sanitized,
  };
}

export async function submitQuoteRequest(
  payload: QuoteRequestPayload
): Promise<SubmissionResult<QuoteRequestPayload>> {
  const { configured, db } = getFirebaseServices();
  if (!configured || !db) {
    throw new Error('Firebase Firestore is not configured. Your quote request was not saved.');
  }

  const sanitized: QuoteRequestPayload = {
    fullName: normalizeRequiredField(payload.fullName, 'Full name', 120),
    companyName: normalizeRequiredField(payload.companyName, 'Company name', 160),
    email: normalizeEmail(payload.email, 'Work email'),
    phone: normalizeRequiredField(payload.phone, 'Phone number', 40),
    industry: normalizeRequiredField(payload.industry, 'Industry sector', 160),
    productCategory: normalizeRequiredField(payload.productCategory, 'Solution category', 160),
    subSolution: normalizeOptionalField(payload.subSolution, 'Specific machine / sub-system', 240),
    targetCycleTime: normalizeOptionalField(payload.targetCycleTime, 'Target cycle time', 120),
    projectSummary: normalizeRequiredField(payload.projectSummary, 'Project requirements', 10000),
  };

  const submittedAtIso = new Date().toISOString();
  await addDoc(collection(db, FIRESTORE_COLLECTIONS.quoteRequests), {
    fullName: sanitized.fullName,
    companyName: sanitized.companyName,
    email: sanitized.email,
    phone: sanitized.phone,
    industry: sanitized.industry,
    productCategory: sanitized.productCategory,
    subSolution: sanitized.subSolution ?? '',
    targetCycleTime: sanitized.targetCycleTime ?? '',
    projectSummary: sanitized.projectSummary,
    status: 'pending_review',
    createdAt: serverTimestamp(),
  });

  return {
    persistedToFirebase: true,
    mode: 'firebase',
    submittedAtIso,
    payload: sanitized,
  };
}

export async function fetchProductsCatalog(): Promise<{
  source: 'firebase' | 'baseline';
  items: ProductCategory[];
}> {
  const { configured, db } = getFirebaseServices();
  if (!configured || !db) {
    return { source: 'baseline', items: PRODUCT_CATEGORIES };
  }

  const snapshot = await getDocs(collection(db, FIRESTORE_COLLECTIONS.products));
  if (snapshot.empty) {
    return { source: 'baseline', items: PRODUCT_CATEGORIES };
  }

  const published = snapshot.docs.filter((document) => document.data().published !== false);
  const items = published
    .map((document, index) => {
      const data = document.data() as Record<string, unknown>;
      const name =
        typeof data.name === 'string'
          ? data.name
          : typeof data.title === 'string'
            ? data.title
            : 'Untitled product';
      const slug =
        typeof data.slug === 'string' && data.slug.trim()
          ? data.slug
          : name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const base = PRODUCT_CATEGORIES.find(
        (item) => item.id === document.id || item.slug === slug
      );
      const rawSpecs = Array.isArray(data.keySpecs)
        ? data.keySpecs
        : Array.isArray(data.specifications)
          ? data.specifications
          : [];
      const keySpecs = rawSpecs.flatMap((specification) => {
        if (
          typeof specification === 'object' &&
          specification !== null &&
          'label' in specification &&
          'value' in specification &&
          typeof specification.label === 'string' &&
          typeof specification.value === 'string'
        ) {
          return [{ label: specification.label, value: specification.value }];
        }
        return [];
      });
      const subProducts = Array.isArray(data.subProducts)
        ? data.subProducts.flatMap((subProduct: unknown) => {
            if (
              typeof subProduct === 'object' &&
              subProduct !== null &&
              'id' in subProduct &&
              'name' in subProduct &&
              'summary' in subProduct &&
              'highlights' in subProduct &&
              typeof subProduct.id === 'string' &&
              typeof subProduct.name === 'string' &&
              typeof subProduct.summary === 'string' &&
              isStringArray(subProduct.highlights)
            ) {
              return [
                {
                  id: subProduct.id,
                  name: subProduct.name,
                  summary: subProduct.summary,
                  highlights: subProduct.highlights,
                },
              ];
            }
            return [];
          })
        : base?.subProducts ?? [];
      return {
        id: document.id,
        order:
          typeof data.order === 'number' && Number.isFinite(data.order)
            ? data.order
            : base?.order ?? index + 1,
        slug,
        title: name,
        shortTitle:
          typeof data.shortTitle === 'string' ? data.shortTitle : base?.shortTitle ?? name,
        tagline: typeof data.tagline === 'string' ? data.tagline : base?.tagline ?? '',
        description:
          typeof data.description === 'string' ? data.description : base?.description ?? '',
        image:
          typeof data.imageUrl === 'string' && data.imageUrl.trim()
            ? data.imageUrl
            : typeof data.image === 'string' && data.image.trim()
              ? data.image
              : base?.image ?? '/images/custom-spm.jpg',
        ...(typeof data.brochureUrl === 'string' && data.brochureUrl.trim()
          ? { brochureUrl: data.brochureUrl }
          : {}),
        accentCode:
          typeof data.accentCode === 'string' ? data.accentCode : base?.accentCode ?? '',
        keySpecs: keySpecs.length > 0 ? keySpecs : base?.keySpecs ?? [],
        applications: isStringArray(data.applications)
          ? data.applications
          : isStringArray(data.features)
            ? data.features
            : base?.applications ?? [],
        subProducts,
      } satisfies ProductCategory;
    })
    .sort((left, right) => left.order - right.order);

  return { source: 'firebase', items };
}

export async function fetchProjectsCatalog(): Promise<{
  source: 'firebase' | 'baseline';
  items: ProjectItem[];
}> {
  const { configured, db } = getFirebaseServices();
  if (!configured || !db) {
    return { source: 'baseline', items: PROJECTS };
  }

  const snapshot = await getDocs(collection(db, FIRESTORE_COLLECTIONS.projects));
  if (snapshot.empty) {
    return { source: 'baseline', items: PROJECTS };
  }

  const published = snapshot.docs.filter((document) => document.data().published !== false);
  const items = published.map((document) => {
    const data = document.data() as Record<string, unknown>;
    const title = typeof data.title === 'string' ? data.title : 'Untitled project';
    const base = PROJECTS.find((item) => item.id === document.id || item.title === title);
    const category =
      typeof data.category === 'string' && data.category.trim()
        ? data.category
        : typeof data.industry === 'string' && data.industry.trim()
          ? data.industry
          : base?.category ?? 'Projects';
    const categorySlug =
      typeof data.categorySlug === 'string' && data.categorySlug.trim()
        ? data.categorySlug
        : PRODUCT_CATEGORIES.find(
            (item) => item.title.toLowerCase() === category.toLowerCase()
          )?.slug ??
          base?.categorySlug ??
          PRODUCT_CATEGORIES[0]?.slug ??
          category.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const image =
      typeof data.imageUrl === 'string' && data.imageUrl.trim()
        ? data.imageUrl
        : typeof data.image === 'string' && data.image.trim()
          ? data.image
          : base?.image ?? '/images/custom-spm.jpg';
    const summary =
      typeof data.summary === 'string'
        ? data.summary
        : typeof data.description === 'string'
          ? data.description
          : base?.summary ?? '';
    return {
      id: document.id,
      title,
      category,
      categorySlug,
      industry: typeof data.industry === 'string' ? data.industry : base?.industry ?? '',
      image,
      imageUrls: isStringArray(data.imageUrls) ? data.imageUrls : [],
      summary,
      engineeringHighlights: isStringArray(data.engineeringHighlights)
        ? data.engineeringHighlights
        : base?.engineeringHighlights ?? [],
      deliverables: isStringArray(data.deliverables)
        ? data.deliverables
        : base?.deliverables ?? [],
    } satisfies ProjectItem;
  });

  return { source: 'firebase', items };
}

export async function fetchGalleryCatalog(): Promise<{
  source: 'firebase' | 'baseline';
  items: GalleryItem[];
}> {
  const { configured, db } = getFirebaseServices();
  if (!configured || !db) {
    return { source: 'baseline', items: GALLERY_ITEMS };
  }

  const snapshot = await getDocs(collection(db, FIRESTORE_COLLECTIONS.gallery));
  if (snapshot.empty) {
    return { source: 'baseline', items: GALLERY_ITEMS };
  }

  const items = snapshot.docs.map((document) => {
    const data = document.data() as Record<string, unknown>;
    const category = typeof data.category === 'string' ? data.category : '';
    const title = typeof data.title === 'string' ? data.title : 'Untitled gallery image';
    const base = GALLERY_ITEMS.find(
      (item) => item.id === document.id || item.title === title
    );
    return {
      id: document.id,
      title,
      category: category || base?.category || '',
      image:
        typeof data.imageUrl === 'string' && data.imageUrl.trim()
          ? data.imageUrl
          : typeof data.image === 'string' && data.image.trim()
            ? data.image
            : base?.image ?? '',
      caption: typeof data.caption === 'string' ? data.caption : base?.caption ?? '',
      unitTag: typeof data.unitTag === 'string' ? data.unitTag : base?.unitTag ?? category,
    } satisfies GalleryItem;
  });

  return { source: 'firebase', items };
}

export async function fetchIndustriesCatalog(): Promise<{
  source: 'firebase' | 'baseline';
  items: IndustryItem[];
}> {
  const { configured, db } = getFirebaseServices();
  if (!configured || !db) {
    return { source: 'baseline', items: INDUSTRIES };
  }

  const snapshot = await getDocs(collection(db, FIRESTORE_COLLECTIONS.industries));
  if (snapshot.empty) {
    return { source: 'baseline', items: INDUSTRIES };
  }

  const published = snapshot.docs.filter((document) => document.data().published !== false);
  const items = published.map((document, index) => {
    const data = document.data() as Record<string, unknown>;
    const name = typeof data.name === 'string' ? data.name : 'Untitled industry';
    const base = INDUSTRIES.find(
      (item) => item.id === document.id || item.name.toLowerCase() === name.toLowerCase()
    );
    const solutions = Array.isArray(data.solutionsDelivered)
      ? data.solutionsDelivered
      : data.applications;
    return {
      id: document.id,
      name,
      code:
        typeof data.code === 'string'
          ? data.code
          : base?.code ?? `IND-${String(index + 1).padStart(2, '0')}`,
      summary:
        typeof data.summary === 'string'
          ? data.summary
          : typeof data.description === 'string'
            ? data.description
            : base?.summary ?? '',
      solutionsDelivered:
        Array.isArray(solutions) && solutions.every((item) => typeof item === 'string')
          ? solutions
          : base?.solutionsDelivered ?? [],
      impactFocus:
        typeof data.impactFocus === 'string'
          ? data.impactFocus
          : base?.impactFocus ?? 'Contact our team to discuss solutions for this industry.',
      ...(typeof data.imageUrl === 'string' && data.imageUrl.trim()
        ? { image: data.imageUrl }
        : typeof data.image === 'string' && data.image.trim()
          ? { image: data.image }
          : {}),
    } satisfies IndustryItem;
  });

  return { source: 'firebase', items };
}

export async function fetchPublicSiteSettings(): Promise<PublicSiteSettings | null> {
  const { configured, db } = getFirebaseServices();
  if (!configured || !db) return null;

  const snapshot = await getDoc(doc(db, FIRESTORE_COLLECTIONS.publicSiteSettings, 'website'));
  if (!snapshot.exists()) return null;

  const data = snapshot.data();
  return {
    ...(typeof data.email === 'string' ? { email: data.email } : {}),
    ...(typeof data.phone === 'string' ? { phone: data.phone } : {}),
    ...(typeof data.address === 'string' ? { address: data.address } : {}),
  };
}
