import { initializeApp, type FirebaseApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import { getAuth, type Auth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore, type Firestore } from 'firebase/firestore';
import appletFirebaseConfig from '../../firebase-applet-config.json';

interface ResolvedFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  databaseId: string;
  recaptchaSiteKey: string;
}

function readEnv(key: string): string {
  const env = import.meta.env as Record<string, string | undefined>;
  const val = env[key];
  return typeof val === 'string' ? val.trim() : '';
}

function resolveFirebaseConfig(): ResolvedFirebaseConfig {
  const envApiKey = readEnv('VITE_FIREBASE_API_KEY');
  const envProjectId = readEnv('VITE_FIREBASE_PROJECT_ID');

  // Prefer AI Studio provisioned firebase-applet-config.json unless explicitly overridden via Vite env vars.
  if (envApiKey && envProjectId && !envApiKey.startsWith('YOUR_')) {
    return {
      apiKey: envApiKey,
      authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN'),
      projectId: envProjectId,
      storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET'),
      messagingSenderId: readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
      appId: readEnv('VITE_FIREBASE_APP_ID'),
      databaseId: readEnv('VITE_FIREBASE_DATABASE_ID') || '(default)',
      recaptchaSiteKey: readEnv('VITE_FIREBASE_RECAPTCHA_SITE_KEY'),
    };
  }

  return {
    apiKey: appletFirebaseConfig.apiKey || '',
    authDomain: appletFirebaseConfig.authDomain || '',
    projectId: appletFirebaseConfig.projectId || '',
    storageBucket: appletFirebaseConfig.storageBucket || '',
    messagingSenderId: appletFirebaseConfig.messagingSenderId || '',
    appId: appletFirebaseConfig.appId || '',
    databaseId: appletFirebaseConfig.firestoreDatabaseId || '(default)',
    recaptchaSiteKey: readEnv('VITE_FIREBASE_RECAPTCHA_SITE_KEY') || appletFirebaseConfig.recaptchaSiteKey || '',
  };
}

const config = resolveFirebaseConfig();

export const isFirebaseConfigured = Boolean(
  config.apiKey &&
    config.projectId &&
    config.appId &&
    !config.apiKey.startsWith('YOUR_') &&
    config.projectId !== 'remixed-project-id'
);

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let initError: string | null = null;

if (isFirebaseConfigured) {
  try {
    appInstance = initializeApp({
      apiKey: config.apiKey,
      authDomain: config.authDomain,
      projectId: config.projectId,
      storageBucket: config.storageBucket,
      messagingSenderId: config.messagingSenderId,
      appId: config.appId,
    });

    // Optional App Check: only initialize when a production reCAPTCHA v3 site key is supplied.
    if (typeof window !== 'undefined' && config.recaptchaSiteKey) {
      initializeAppCheck(appInstance, {
        provider: new ReCaptchaV3Provider(config.recaptchaSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
    }

    authInstance = getAuth(appInstance);
    dbInstance =
      config.databaseId && config.databaseId !== '(default)'
        ? getFirestore(appInstance, config.databaseId)
        : getFirestore(appInstance);
  } catch (error) {
    initError = error instanceof Error ? error.message : 'Unable to initialize Firebase.';
  }
} else {
  initError = 'Firebase configuration is missing or incomplete.';
}

export const app = appInstance;
export const auth = authInstance;
export const db = dbInstance;
export const firebaseConfigError = initError;

let connectionTested = false;

/**
 * Lightweight startup connectivity probe against a non-sensitive sentinel doc.
 * A permission-denied response proves the client reached Firestore cleanly; only
 * "client is offline" indicates a configuration or network issue.
 */
export async function testFirestoreConnection(): Promise<void> {
  if (!dbInstance || connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(dbInstance, 'test', 'connection'));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.toLowerCase().includes('the client is offline')) {
      console.error('Firestore connection check failed: client is offline. Verify Firebase config.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testFirestoreConnection();
}
