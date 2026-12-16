import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import type { Analytics } from 'firebase/analytics';

// Adi Parva Firebase web config (public by design; access is controlled by firestore.rules).
// Env vars override these, e.g. for a staging project.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyCmvrNI_4ye1Up_kTRQ-HtBOuNl78w_uYY',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'adi-parva-official.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'adi-parva-official',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'adi-parva-official.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '601836981514',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:601836981514:web:f337551da1cc8f9dc8bef3',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-RN8499LGL1',
};

// Initialize Firebase (Singleton pattern to prevent re-initialization on Next.js HMR)
const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Services
const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);
const storage: FirebaseStorage = getStorage(app);

// Defer Analytics initialization until idle so GTM never blocks LCP or main-thread interaction
let analytics: Promise<Analytics | null> = Promise.resolve(null);
if (typeof window !== 'undefined') {
  analytics = new Promise((resolve) => {
    const init = () => {
      import('firebase/analytics')
        .then(async ({ isSupported, getAnalytics }) => {
          const supported = await isSupported();
          resolve(supported ? getAnalytics(app) : null);
        })
        .catch(() => resolve(null));
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number };
    if (typeof w.requestIdleCallback === 'function') {
      w.requestIdleCallback(init, { timeout: 4000 });
    } else {
      window.setTimeout(init, 2500);
    }
  });
}

export { app, firebaseConfig, auth, db, storage, analytics };
