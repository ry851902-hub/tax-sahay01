import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/firebase';
import { extractFirebaseErrorCode } from './firestoreError';

/**
 * NOTE: By design, public admin registration does NOT exist anywhere in TAX SAHAY.
 * Administrator access is enforced server-side in firestore.rules exclusively for the
 * verified project owner account. No admin email or password is stored in frontend code.
 */

function createTaggedError(message: string, code: string): Error & { code: string } {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
}

/**
 * Verifies with Firestore security rules on the server that the currently signed-in
 * user is the sole authorized project owner. Never trusts client-side checks alone.
 */
export async function verifyAdminAccess(): Promise<boolean> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) {
    return false;
  }

  try {
    const probeQuery = query(collection(db, 'before_surveys'), limit(1));
    await getDocs(probeQuery);
    return true;
  } catch (error) {
    const code = extractFirebaseErrorCode(error);
    if (code === 'permission-denied') {
      return false;
    }
    throw error;
  }
}

export async function signInAdminWithGoogle(): Promise<User> {
  if (!isFirebaseConfigured || !auth || !db) {
    throw createTaggedError('Firebase is not configured.', 'app/not-configured');
  }

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const credential = await signInWithPopup(auth, provider);
  let isOwner = false;

  try {
    isOwner = await verifyAdminAccess();
  } catch (error) {
    await signOut(auth).catch(() => {});
    throw error;
  }

  if (!isOwner) {
    await signOut(auth).catch(() => {});
    throw createTaggedError(
      'This account is not authorized to access the administrator portal.',
      'app/not-authorized'
    );
  }

  return credential.user;
}

export async function signOutAdmin(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function subscribeToAuthChanges(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export type AuthErrorKey =
  | 'notConfigured'
  | 'notAuthorized'
  | 'popupClosed'
  | 'popupBlocked'
  | 'unauthorizedDomain'
  | 'networkError'
  | 'operationNotAllowed'
  | 'tooManyRequests'
  | 'generic';

export function mapAuthErrorToKey(error: unknown): AuthErrorKey {
  const code = extractFirebaseErrorCode(error);
  switch (code) {
    case 'app/not-configured':
      return 'notConfigured';
    case 'app/not-authorized':
    case 'permission-denied':
      return 'notAuthorized';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'popupClosed';
    case 'auth/popup-blocked':
      return 'popupBlocked';
    case 'auth/unauthorized-domain':
      return 'unauthorizedDomain';
    case 'auth/network-request-failed':
      return 'networkError';
    case 'auth/operation-not-allowed':
      return 'operationNotAllowed';
    case 'auth/too-many-requests':
      return 'tooManyRequests';
    default:
      return 'generic';
  }
}
