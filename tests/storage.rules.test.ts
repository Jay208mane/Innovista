import { readFileSync } from 'node:fs';
import { after, before, beforeEach, test } from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from 'firebase/storage';

const projectId = 'demo-innovista-automation';
let testEnvironment: RulesTestEnvironment;

before(async () => {
  testEnvironment = await initializeTestEnvironment({
    projectId,
    storage: {
      rules: readFileSync(new URL('../storage.rules', import.meta.url), 'utf8'),
    },
  });
});

beforeEach(async () => {
  await testEnvironment.clearStorage();
});

after(async () => {
  await testEnvironment.cleanup();
});

function imageBlob(contentType = 'image/jpeg'): Blob {
  return new Blob([new Uint8Array([0xff, 0xd8, 0xff])], { type: contentType });
}

test('allows public reads but restricts gallery uploads to admins and supported image types', async () => {
  const adminStorage = testEnvironment.authenticatedContext('admin-user', { admin: true }).storage();
  const userStorage = testEnvironment.authenticatedContext('regular-user').storage();
  const publicStorage = testEnvironment.unauthenticatedContext().storage();
  const imagePath = 'gallery/rules-test.jpg';

  await assertSucceeds(
    uploadBytes(ref(adminStorage, imagePath), imageBlob(), { contentType: 'image/jpeg' })
  );
  await assertSucceeds(getDownloadURL(ref(publicStorage, imagePath)));
  await assertFails(
    uploadBytes(ref(userStorage, 'gallery/unauthorized.jpg'), imageBlob(), { contentType: 'image/jpeg' })
  );
  await assertFails(
    uploadBytes(ref(adminStorage, 'gallery/unsupported.svg'), imageBlob('image/svg+xml'), { contentType: 'image/svg+xml' })
  );
  await assertFails(
    uploadBytes(
      ref(adminStorage, 'gallery/too-large.jpg'),
      new Blob([new Uint8Array(10 * 1024 * 1024 + 1)], { type: 'image/jpeg' }),
      { contentType: 'image/jpeg' }
    )
  );
});

test('requires an admin claim to delete gallery files', async () => {
  const adminStorage = testEnvironment.authenticatedContext('admin-user', { admin: true }).storage();
  const userStorage = testEnvironment.authenticatedContext('regular-user').storage();
  const imageRef = ref(adminStorage, 'gallery/delete-test.webp');
  await assertSucceeds(
    uploadBytes(imageRef, imageBlob('image/webp'), { contentType: 'image/webp' })
  );

  await assertFails(deleteObject(ref(userStorage, 'gallery/delete-test.webp')));
  await assertSucceeds(deleteObject(imageRef));
});
