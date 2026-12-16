import {
  Category,
  Product,
  Order,
  Customer,
  Coupon,
  SeasonalOffer,
  HeroSlide,
  AdminUser,
  JournalArticle,
  SiteContent,
  StockMovement,
} from './types';
import {
  seedCategories,
  seedProducts,
  seedOrders,
  seedCustomers,
  seedCoupons,
  seedOffers,
  seedHeroSlides,
  seedAdminUsers,
  seedJournalArticles,
  seedSiteContent,
  seedStockMovements,
} from './seed';

const STORAGE_KEY = 'adi_parva_store_v10';

export interface StoreData {
  categories: Category[];
  products: Product[];
  orders: Order[];
  customers: Customer[];
  coupons: Coupon[];
  offers: SeasonalOffer[];
  heroSlides: HeroSlide[];
  adminUsers: AdminUser[];
  journalArticles: JournalArticle[];
  siteContent: SiteContent;
  stockMovements: StockMovement[];
}

let memoryCache: StoreData | null = null;

export function getInitialSeedData(): StoreData {
  return {
    categories: [...seedCategories],
    products: [...seedProducts],
    orders: [...seedOrders],
    customers: [...seedCustomers],
    coupons: [...seedCoupons],
    offers: [...seedOffers],
    heroSlides: [...seedHeroSlides],
    adminUsers: [...seedAdminUsers],
    journalArticles: [...seedJournalArticles],
    siteContent: { ...seedSiteContent },
    stockMovements: [...seedStockMovements],
  };
}

export function getStoreData(): StoreData {
  if (memoryCache) {
    return memoryCache;
  }

  if (typeof window === 'undefined') {
    return getInitialSeedData();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialSeedData();
      memoryCache = initial;
      return initial;
    }
    const parsed = JSON.parse(raw);
    memoryCache = parsed;
    return parsed;
  } catch (err) {
    console.error('Failed to read localStorage store, fallback to seed:', err);
    const initial = getInitialSeedData();
    memoryCache = initial;
    return initial;
  }
}

export function saveStoreData(data: StoreData): void {
  memoryCache = data;
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save to localStorage store:', err);
  }
}

export function resetStore(): StoreData {
  const fresh = getInitialSeedData();
  memoryCache = fresh;
  saveStoreData(fresh);
  return fresh;
}

/** Re-read from localStorage (picks up changes made in another tab). */
export function reloadStoreData(): StoreData {
  memoryCache = null;
  return getStoreData();
}

/** Save and throw if the browser refuses (e.g. storage full) — used by the admin portal. */
export function saveStoreDataStrict(data: StoreData): void {
  if (typeof window === 'undefined') throw new Error('Saving is only possible in the browser.');
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  memoryCache = data;
}

/** Replace the in-memory product list (not saved to the browser) — used for products loaded from Firestore. */
export function setRuntimeProducts(products: Product[]): void {
  memoryCache = { ...getStoreData(), products };
}
