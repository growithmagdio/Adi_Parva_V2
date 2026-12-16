'use client';

import type { Product } from './types';
import { getStoreData, getInitialSeedData, setRuntimeProducts } from './store';

/** "firebase" (default) reads the shop's products from Firestore; "local" keeps the browser demo. */
export const DATA_BACKEND: 'local' | 'firebase' = process.env.NEXT_PUBLIC_DATA_BACKEND === 'local' ? 'local' : 'firebase';

let pending: Promise<void> | null = null;
let liveCount = 0;

/**
 * Loads the products shown on the website from Firestore once per page load.
 * Until the client adds their first product, the shop keeps showing the sample catalogue.
 */
export function ensureLiveCatalog(): Promise<void> {
  if (typeof window === 'undefined' || DATA_BACKEND !== 'firebase') return Promise.resolve();
  if (!pending) {
    pending = (async () => {
      const [{ db }, fs] = await Promise.all([import('@/lib/firebase/config'), import('firebase/firestore')]);
      const snap = await fs.getDocs(fs.query(fs.collection(db, 'products'), fs.where('status', '==', 'live')));
      const list = snap.docs.map((d) => ({ ...(d.data() as Product), id: d.id }));
      liveCount = list.length;
      list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      setRuntimeProducts(list.length > 0 ? list : getInitialSeedData().products);
    })().catch((err) => {
      console.warn('Could not load products from Firestore; showing the built-in catalogue.', err);
      pending = null;
      if (!getStoreData().products.length) setRuntimeProducts(getInitialSeedData().products);
    });
  }
  return pending;
}

/** True once real products exist in Firestore (sample catalogue no longer shown). */
export const hasLiveProducts = () => liveCount > 0;
