'use client';

/**
 * FIREBASE BACKEND — the default. Set NEXT_PUBLIC_DATA_BACKEND=local for the browser-only demo.
 * Config lives in src/lib/firebase/config.ts. Uses only the client SDK,
 * so it works on Cloudflare Pages without a Node server.
 *
 * Collections:  products/{id}  stockMovements/{id}  orders/{id}  admins/{uid}
 * Photos:       Cloudinary (free plan), folder adi-parva/products
 * Security comes from firestore.rules: only uids listed in admins/ can write.
 */

import type { Order, OrderStatus, Product, StockMovement } from '@/lib/data/types';
import type { AdminBackend, AdminSession } from './types';
import { applyStockChange, makeMovement } from './shared';
import { compressImage } from './local';
import { uploadToCloudinary } from '@/lib/cloudinary';

const sdk = async () => {
  const [auth, fs, cfg] = await Promise.all([import('firebase/auth'), import('firebase/firestore'), import('@/lib/firebase/config')]);
  return { auth, fs, a: cfg.auth, db: cfg.db };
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
      if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found') || code.includes('invalid-email')) {
        throw new Error('Email or password is incorrect.');
      }
      if (code.includes('too-many-requests')) throw new Error('Too many attempts. Please wait a few minutes and try again.');
      if (code.includes('network-request-failed')) throw new Error('Cannot reach the login server. Check your internet connection and try again.');
      if (code.includes('permission-denied')) {
        throw new Error('Signed in, but admin access is blocked. Make sure the Firestore rules are published and this account is listed in "admins".');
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
    const small = await compressImage(file, 2000, 0.9);
    return uploadToCloudinary(small, productId);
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
