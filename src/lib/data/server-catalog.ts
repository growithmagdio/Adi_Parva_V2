import type { Product } from './types';
import { getInitialSeedData } from './store';

/**
 * Server-side view of the live catalogue for checkout price checks.
 * Reads products marked "live" from Firestore (public by the security rules);
 * falls back to the sample catalogue until the client adds their own products.
 */
export async function getServerCatalog(): Promise<Product[]> {
  if (process.env.NEXT_PUBLIC_DATA_BACKEND === 'local') return getInitialSeedData().products;
  try {
    const [{ db }, fs] = await Promise.all([import('@/lib/firebase/config'), import('firebase/firestore')]);
    const snap = await fs.getDocs(fs.query(fs.collection(db, 'products'), fs.where('status', '==', 'live')));
    const list = snap.docs.map((d) => ({ ...(d.data() as Product), id: d.id }));
    return list.length ? list : getInitialSeedData().products;
  } catch (err) {
    console.warn('Server catalogue: Firestore unavailable, using sample catalogue.', err);
    return getInitialSeedData().products;
  }
}
