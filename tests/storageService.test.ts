import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  getStorageOperationErrorMessage,
  isManagedStoragePath,
  MAX_IMAGE_SOURCE_BYTES,
  validateImageFile,
} from '../src/lib/firebase/storageService.ts';

function fakeFile(name: string, type: string, sizeBytes: number): File {
  const bytes = new Uint8Array(Math.min(sizeBytes, 16));
  const file = new File([bytes], name, { type });
  if (sizeBytes !== bytes.byteLength) {
    Object.defineProperty(file, 'size', { value: sizeBytes });
  }
  return file;
}

test('validateImageFile accepts supported JPEG, PNG, WebP, and GIF files', () => {
  assert.equal(validateImageFile(fakeFile('cell.jpg', 'image/jpeg', 1024)), 'image/jpeg');
  assert.equal(validateImageFile(fakeFile('washer.png', 'image/png', 2048)), 'image/png');
  assert.equal(validateImageFile(fakeFile('rig.webp', 'image/webp', 4096)), 'image/webp');
  assert.equal(validateImageFile(fakeFile('motion.gif', 'image/gif', 8192)), 'image/gif');
});

test('validateImageFile rejects invalid MIME types, spoofed extensions, empty files, and oversized files', () => {
  assert.throws(() => validateImageFile(fakeFile('brochure.pdf', 'application/pdf', 1024)));
  assert.throws(() => validateImageFile(fakeFile('fake.jpg', 'application/pdf', 1024)));
  assert.throws(() => validateImageFile(fakeFile('vector.svg', 'image/svg+xml', 1024)));
  assert.throws(() => validateImageFile(fakeFile('script.exe', '', 1024)));
  assert.throws(() => validateImageFile(fakeFile('empty.png', 'image/png', 0)));
  assert.throws(() =>
    validateImageFile(fakeFile('huge.jpg', 'image/jpeg', MAX_IMAGE_SOURCE_BYTES + 1))
  );
});

test('isManagedStoragePath validates all standardized admin Storage directories only', () => {
  assert.equal(isManagedStoragePath('products/images/123-part.webp'), true);
  assert.equal(isManagedStoragePath('industries/images/123-auto.jpg'), true);
  assert.equal(isManagedStoragePath('projects/images/123-cover.png'), true);
  assert.equal(isManagedStoragePath('projects/gallery/123-detail.jpg'), true);
  assert.equal(isManagedStoragePath('gallery/123-cell.gif'), true);

  assert.equal(isManagedStoragePath('/images/robotic-automation.jpg'), false);
  assert.equal(isManagedStoragePath('products/images/nested/file.jpg'), false);
  assert.equal(isManagedStoragePath('products/brochures/spec.pdf'), false);
  assert.equal(isManagedStoragePath('https://example.com/test.jpg'), false);
});

test('getStorageOperationErrorMessage translates Firebase Storage errors cleanly', () => {
  const unauthorized = Object.assign(new Error('Unauthorized'), { code: 'storage/unauthorized' });
  assert.match(getStorageOperationErrorMessage(unauthorized), /admin=true claim/i);

  const missingBucket = Object.assign(new Error('Missing'), { code: 'storage/bucket-not-found' });
  assert.match(getStorageOperationErrorMessage(missingBucket), /VITE_FIREBASE_STORAGE_BUCKET/);
});
