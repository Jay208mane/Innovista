import { readFileSync } from 'node:fs';
import { after, before, beforeEach, test } from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

const projectId = 'demo-innovista-automation';
let testEnvironment: RulesTestEnvironment;

before(async () => {
  testEnvironment = await initializeTestEnvironment({
    projectId,
    firestore: {
      rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'),
    },
  });
});

beforeEach(async () => {
  await testEnvironment.clearFirestore();
});

after(async () => {
  await testEnvironment.cleanup();
});

function contactEnquiry() {
  return {
    fullName: 'Test Visitor',
    companyName: 'Example Manufacturing',
    email: 'visitor@example.com',
    phone: '+91 1234567890',
    subject: 'Automation enquiry',
    message: 'Please contact me about an automation project.',
    status: 'new',
    createdAt: serverTimestamp(),
  };
}

function quoteRequest() {
  return {
    fullName: 'Test Visitor',
    companyName: 'Example Manufacturing',
    email: 'visitor@example.com',
    phone: '+91 1234567890',
    industry: 'Automotive',
    productCategory: 'Robotic Automation',
    subSolution: '',
    targetCycleTime: '',
    projectSummary: 'Please provide a quote for a robotic cell.',
    status: 'pending_review',
    createdAt: serverTimestamp(),
  };
}

test('allows valid public contact and quote submissions without exposing them', async () => {
  const visitorDb = testEnvironment.unauthenticatedContext().firestore();
  const adminDb = testEnvironment.authenticatedContext('admin-user', { admin: true }).firestore();
  const contactRef = doc(visitorDb, 'contactEnquiries', 'valid-contact');
  const quoteRef = doc(visitorDb, 'quoteRequests', 'valid-quote');

  await assertSucceeds(setDoc(contactRef, contactEnquiry()));
  await assertSucceeds(setDoc(quoteRef, quoteRequest()));
  await assertFails(getDoc(contactRef));
  await assertFails(getDocs(collection(visitorDb, 'quoteRequests')));
  await assertSucceeds(getDoc(doc(adminDb, 'contactEnquiries', 'valid-contact')));
  await assertSucceeds(getDoc(doc(adminDb, 'quoteRequests', 'valid-quote')));
  await assertSucceeds(updateDoc(doc(adminDb, 'contactEnquiries', 'valid-contact'), { status: 'contacted' }));
  await assertSucceeds(updateDoc(doc(adminDb, 'quoteRequests', 'valid-quote'), { status: 'quoted' }));
  await assertSucceeds(deleteDoc(doc(adminDb, 'contactEnquiries', 'valid-contact')));
  await assertSucceeds(deleteDoc(doc(adminDb, 'quoteRequests', 'valid-quote')));
});

test('rejects malformed or over-permissive public submission payloads', async () => {
  const visitorDb = testEnvironment.unauthenticatedContext().firestore();
  const invalidContact = [
    { ...contactEnquiry(), status: 'completed' },
    { ...contactEnquiry(), phone: 1234567890 },
    { ...contactEnquiry(), email: 'not-an-email' },
    { ...contactEnquiry(), fullName: '   ' },
    { ...contactEnquiry(), message: 'x'.repeat(10001) },
    { ...contactEnquiry(), extraField: 'not allowed' },
    { ...contactEnquiry(), createdAt: new Date() },
  ];
  const invalidQuote = [
    { ...quoteRequest(), status: 'approved' },
    { ...quoteRequest(), industry: 42 },
    { ...quoteRequest(), email: 'not-an-email' },
    { ...quoteRequest(), fullName: '   ' },
    { ...quoteRequest(), projectSummary: 'x'.repeat(10001) },
    { ...quoteRequest(), extraField: 'not allowed' },
  ];

  for (const [index, payload] of invalidContact.entries()) {
    await assertFails(setDoc(doc(visitorDb, 'contactEnquiries', `invalid-contact-${index}`), payload));
  }
  for (const [index, payload] of invalidQuote.entries()) {
    await assertFails(setDoc(doc(visitorDb, 'quoteRequests', `invalid-quote-${index}`), payload));
  }
});

test('requires the admin claim for private and managed collections', async () => {
  const visitorDb = testEnvironment.unauthenticatedContext().firestore();
  const signedInDb = testEnvironment.authenticatedContext('ordinary-user').firestore();
  const adminDb = testEnvironment.authenticatedContext('admin-user', { admin: true }).firestore();

  await assertFails(getDocs(collection(visitorDb, 'customers')));
  await assertFails(getDocs(collection(signedInDb, 'contactEnquiries')));
  await assertFails(setDoc(doc(signedInDb, 'products', 'unauthorized'), { title: 'Denied' }));
  await assertFails(setDoc(doc(signedInDb, 'admins', 'unauthorized'), { admin: true }));
  await assertFails(getDocs(collection(signedInDb, 'admins')));
  await assertFails(getDocs(collection(adminDb, 'admins')));
  for (const collectionName of [
    'customers',
    'leads',
    'followUps',
    'quotations',
    'activities',
    'inquiries',
    'siteSettings',
  ]) {
    await assertFails(getDocs(collection(signedInDb, collectionName)));
    await assertSucceeds(
      setDoc(doc(adminDb, collectionName, `authorized-${collectionName}`), { private: true })
    );
  }
  await assertSucceeds(setDoc(doc(adminDb, 'products', 'authorized'), { title: 'Admin product' }));
  await assertFails(setDoc(doc(adminDb, 'admins', 'ordinary-user'), { admin: true }));
  await assertFails(setDoc(doc(adminDb, 'analyticsDaily', '2026-01-01'), { views: 10 }));
});

test('keeps public catalog reads available while denying public writes', async () => {
  await testEnvironment.withSecurityRulesDisabled(async (context) => {
    const adminOnlyDb = context.firestore();
    await setDoc(doc(adminOnlyDb, 'products', 'public-product'), { title: 'Published product' });
    await setDoc(doc(adminOnlyDb, 'projects', 'public-project'), { title: 'Published project' });
    await setDoc(doc(adminOnlyDb, 'industries', 'public-industry'), { name: 'Public industry' });
    await setDoc(doc(adminOnlyDb, 'galleryItems', 'public-gallery-item'), { title: 'Public image' });
    await setDoc(doc(adminOnlyDb, 'publicSiteSettings', 'website'), {
      email: 'public@example.com',
      phone: '+91 9000000000',
      address: 'Public address',
      updatedAt: serverTimestamp(),
    });
  });

  const visitorDb = testEnvironment.unauthenticatedContext().firestore();
  const adminDb = testEnvironment.authenticatedContext('admin-user', { admin: true }).firestore();
  await assertSucceeds(getDoc(doc(visitorDb, 'products', 'public-product')));
  await assertSucceeds(getDoc(doc(visitorDb, 'projects', 'public-project')));
  await assertSucceeds(getDoc(doc(visitorDb, 'industries', 'public-industry')));
  await assertSucceeds(getDoc(doc(visitorDb, 'galleryItems', 'public-gallery-item')));
  await assertSucceeds(getDoc(doc(visitorDb, 'publicSiteSettings', 'website')));
  await assertFails(getDocs(collection(visitorDb, 'publicSiteSettings')));
  await assertFails(setDoc(doc(visitorDb, 'projects', 'unauthorized'), { title: 'Denied' }));
  await assertFails(
    setDoc(doc(visitorDb, 'publicSiteSettings', 'website'), {
      email: 'attacker@example.com',
      phone: '+91 9000000000',
      address: 'Public address',
      updatedAt: serverTimestamp(),
    })
  );
  await assertSucceeds(
    setDoc(doc(adminDb, 'publicSiteSettings', 'website'), {
      email: 'admin@example.com',
      phone: '+91 9000000000',
      address: 'Updated address',
      updatedAt: serverTimestamp(),
    })
  );
});

test('supports full admin CRUD and dashboard count aggregation across managed collections', async () => {
  const adminDb = testEnvironment.authenticatedContext('admin-user', { admin: true }).firestore();
  const nonAdminDb = testEnvironment.authenticatedContext('regular-user').firestore();

  const managedCollections = [
    'products',
    'projects',
    'industries',
    'galleryItems',
    'customers',
    'siteSettings',
  ];

  for (const colName of managedCollections) {
    const ref = doc(adminDb, colName, `test-${colName}`);
    await assertSucceeds(setDoc(ref, { name: `Test ${colName}`, updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(ref, { name: `Updated ${colName}` }));
    await assertSucceeds(getDocs(collection(adminDb, colName)));
    await assertSucceeds(deleteDoc(ref));
  }

  // Verify dashboard getCountFromServer on private collections for admin vs non-admin
  await assertSucceeds(getCountFromServer(collection(adminDb, 'contactEnquiries')));
  await assertSucceeds(getCountFromServer(collection(adminDb, 'quoteRequests')));
  await assertSucceeds(getCountFromServer(collection(adminDb, 'customers')));
  await assertFails(getCountFromServer(collection(nonAdminDb, 'contactEnquiries')));
  await assertFails(getCountFromServer(collection(nonAdminDb, 'quoteRequests')));
});
