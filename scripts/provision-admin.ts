import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline/promises';

type CustomClaims = Record<string, unknown>;

function firebaseErrorCode(error: unknown): string | undefined {
  if (error instanceof Error && 'code' in error && typeof error.code === 'string') {
    return error.code;
  }
  return undefined;
}

function jsonValuesEqual(expected: unknown, actual: unknown): boolean {
  if (expected === actual) return true;

  if (Array.isArray(expected)) {
    return (
      Array.isArray(actual) &&
      expected.length === actual.length &&
      expected.every((value, index) => jsonValuesEqual(value, actual[index]))
    );
  }

  if (
    Array.isArray(actual) ||
    expected === null ||
    actual === null ||
    typeof expected !== 'object' ||
    typeof actual !== 'object'
  ) {
    return false;
  }

  const expectedEntries = Object.entries(expected);
  const actualRecord = actual as Record<string, unknown>;
  return (
    expectedEntries.length === Object.keys(actualRecord).length &&
    expectedEntries.every(
      ([key, value]) =>
        Object.prototype.hasOwnProperty.call(actualRecord, key) &&
        jsonValuesEqual(value, actualRecord[key])
    )
  );
}

async function main(): Promise<void> {
  const [uid, ...extraArguments] = process.argv.slice(2);
  if (!uid?.trim() || uid.length > 128 || extraArguments.length > 0) {
    console.error('Usage: npm run admin:provision -- <FIREBASE_AUTH_UID>');
    process.exitCode = 1;
    return;
  }

  const projectId =
    process.env.GOOGLE_CLOUD_PROJECT?.trim() || process.env.GCLOUD_PROJECT?.trim();
  if (!projectId) {
    console.error('Set GOOGLE_CLOUD_PROJECT to the Firebase project ID before running this script.');
    process.exitCode = 1;
    return;
  }

  if (!stdin.isTTY || !stdout.isTTY) {
    console.error('Run this provisioning command in an interactive terminal for confirmation.');
    process.exitCode = 1;
    return;
  }

  const prompt = createInterface({ input: stdin, output: stdout });
  let confirmation: string;
  try {
    confirmation = await prompt.question(
      `Type PROVISION to grant admin access to Firebase Auth UID "${uid}": `
    );
  } finally {
    prompt.close();
  }

  if (confirmation !== 'PROVISION') {
    console.log('Cancelled. No changes were made.');
    return;
  }

  try {
    const app = initializeApp({
      credential: applicationDefault(),
      projectId,
    });
    const adminAuth = getAuth(app);
    const currentUser = await adminAuth.getUser(uid);
    const currentClaims = (currentUser.customClaims ?? {}) as CustomClaims;
    const expectedClaims: CustomClaims = {
      ...currentClaims,
      admin: true,
    };

    await adminAuth.setCustomUserClaims(uid, expectedClaims);

    const verifiedUser = await adminAuth.getUser(uid);
    const verifiedClaims = (verifiedUser.customClaims ?? {}) as CustomClaims;

    if (
      verifiedClaims.admin !== true ||
      !jsonValuesEqual(expectedClaims, verifiedClaims)
    ) {
      throw new Error('The custom claim read-back did not match the requested update.');
    }

    console.log(`Verified admin=true for Firebase Authentication UID "${uid}".`);
    console.log('Existing custom claims were preserved.');
    console.log('Have the user refresh their Firebase ID token by signing in again.');
  } catch (error: unknown) {
    const code = firebaseErrorCode(error);
    console.error(
      code
        ? `Admin provisioning failed (${code}). Check the UID, project, ADC identity, and IAM permissions.`
        : 'Admin provisioning failed. Check the UID, project, ADC identity, and IAM permissions.'
    );
    process.exitCode = 1;
  }
}

await main();
