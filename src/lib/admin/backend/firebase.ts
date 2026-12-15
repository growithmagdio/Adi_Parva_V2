'use client';

/**
 * FIREBASE BACKEND — switched on by NEXT_PUBLIC_DATA_BACKEND=firebase plus the
 * NEXT_PUBLIC_FIREBASE_* keys (see docs/ADMIN_PORTAL.md). Uses only the client SDK,
 * so it works on Cloudflare Pages without a Node server.
 *
 * Collections:  products/{id}  stockMovements/{id}  orders/{id}  admins/{uid}
 * Storage:      products/{productId}/{timestamp}.webp
 * Security comes from firestore.rules / storage.rules: only uids listed in admins/ can write.
 */

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import type { Order, OrderStatus, Product, StockMovement } from '@/lib/data/types';
import type { AdminBackend, AdminSession } from './types';
import { applyStockChange, makeMovement } from './shared';
import { compressImage } from './local';

function firebaseApp(): FirebaseApp {
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  if (!config.apiKey || !config.projectId) {
    throw new Error('Firebase keys are missing. Add the NEXT_PUBLIC_FIREBASE_* environment variables.');
  }
  return getApps().length ? getApp() : initializeApp(config);
}

const sdk = async () => {
  const [auth, fs, st] = await Promise.all([import('firebase/auth'), import('firebase/firestore'), import('firebase/storage')]);
  const app = firebaseApp();
  return { auth, fs, st, a: auth.getAuth(app), db: fs.getFirestore(app), storage: st.getStorage(app) };
};

/** Firestore rejects `undefined` values, so strip them before writing. */
function clean<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

async function requireAdmin(uid: string, email: string): Promise<AdminSession> {
  const { fs, db } = await sdk();
  const snap = await fs.getDoc(fs.doc(db, 'admins', uid));
  if (!snap.exists()) throw new Error('This account is not an Adi Parva admin.');
  const d = snap.data() as { name?: string };
  return { uid, email, name: d.name || email };
}

export const firebaseBackend: AdminBackend = {
  kind: 'firebase',

  async signIn(email, password) {
    const { auth, a } = await sdk();
    try {
      const cred = await auth.signInWithEmailAndPassword(a, email.trim(), password);
      return await requireAdmin(cred.user.uid, cred.user.email || email);
    } catch (err) {
      await auth.signOut(a).catch(() => {});
      const code = (err as { code?: string }).code || '';
      if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
        throw new Error('Email or password is incorrect.');
      }
      throw err instanceof Error ? err : new Error('Sign-in failed.');
    }
  },

  async signOut() {
    const { auth, a } = await sdk();
    await auth.signOut(a);
  },

  onSessionChange(cb) {
    let unsub = () => {};
    let cancelled = false;
    sdk()
      .then(({ auth, a }) => {
        if (cancelled) return;
        unsub = auth.onAuthStateChanged(a, async (user) => {
          if (!user) return cb(null);
          try {
            cb(await requireAdmin(user.uid, user.email || ''));
          } catch {
            cb(null);
          }
        });
      })
      .catch(() => cb(null));
    return () => {
      cancelled = true;
      unsub();
    };
  },

  async changePassword(currentPassword, newPassword) {
    const { auth, a } = await sdk();
    const user = a.currentUser;
    if (!user?.email) throw new Error('Please sign in again.');
    await auth.reauthenticateWithCredential(user, auth.EmailAuthProvider.credential(user.email, currentPassword));
    await auth.updatePassword(user, newPassword);
  },

  async listProducts() {
    const { fs, db } = await sdk();
    const snap = await fs.getDocs(fs.collection(db, 'products'));
    return snap.docs.map((d) => ({ ...(d.data() as Product), id: d.id })).sort((x, y) => (x.createdAt < y.createdAt ? 1 : -1));
  },

  async getProduct(id) {
    const { fs, db } = await sdk();
    const snap = await fs.getDoc(fs.doc(db, 'products', id));
    return snap.exists() ? ({ ...(snap.data() as Product), id: snap.id }) : null;
  },

  async saveProduct(product) {
    const { fs, db } = await sdk();
    await fs.setDoc(fs.doc(db, 'products', product.id), clean({ ...product, updatedAt: new Date().toISOString() }));
    return product;
  },

  async deleteProduct(id) {
    const { fs, db } = await sdk();
    await fs.deleteDoc(fs.doc(db, 'products', id));
  },

  async uploadImage(file, productId) {
    const { st, storage } = await sdk();
    const small = await compressImage(file);
    const r = st.ref(storage, `products/${productId}/${Date.now()}.webp`);
    await st.uploadBytes(r, small, { contentType: 'image/webp', cacheControl: 'public,max-age=31536000,immutable' });
    return st.getDownloadURL(r);
  },

  async adjustStock(productId, variantId, change, reason, note) {
    const { fs, db, a } = await sdk();
    const ref = fs.doc(db, 'products', productId);
    return fs.runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) throw new Error('Product not found.');
      const { product, before, after, variant } = applyStockChange({ ...(snap.data() as Product), id: snap.id }, variantId, change);
      tx.update(ref, { variants: clean(product.variants), totalStock: product.totalStock });
      const mov = makeMovement(product, variant, change, before, after, reason, note, a.currentUser?.uid || '', a.currentUser?.email || '');
      tx.set(fs.doc(db, 'stockMovements', mov.id), clean(mov));
      return product;
    });
  },

  async listStockMovements() {
    const { fs, db } = await sdk();
    const q = fs.query(fs.collection(db, 'stockMovements'), fs.orderBy('createdAt', 'desc'), fs.limit(300));
    const snap = await fs.getDocs(q);
    return snap.docs.map((d) => d.data() as StockMovement);
  },

  async listOrders() {
    const { fs, db } = await sdk();
    const q = fs.query(fs.collection(db, 'orders'), fs.orderBy('placedAt', 'desc'), fs.limit(300));
    const snap = await fs.getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Order), id: d.id }));
  },

  async updateOrderStatus(id: string, status: OrderStatus, note: string) {
    const { fs, db } = await sdk();
    const ref = fs.doc(db, 'orders', id);
    const snap = await fs.getDoc(ref);
    if (!snap.exists()) throw new Error('Order not found.');
    const order = { ...(snap.data() as Order), id };
    order.status = status;
    order.timeline = [...(order.timeline || []), { status, at: new Date().toISOString(), note }];
    await fs.updateDoc(ref, { status, timeline: clean(order.timeline) });
    return order;
  },
};
