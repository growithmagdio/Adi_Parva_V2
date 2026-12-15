'use client';

import { reloadStoreData, saveStoreDataStrict, type StoreData } from '@/lib/data/store';
import type { Order, OrderStatus } from '@/lib/data/types';
import type { AdminBackend, AdminSession } from './types';
import { applyStockChange, makeMovement } from './shared';

/**
 * DEMO BACKEND — data lives only in this browser (localStorage).
 * Use it to try the portal. Real stock must go in after Firebase is connected,
 * because nothing saved here reaches customers on other devices.
 */

const AUTH_KEY = 'adi_parva_admin_auth_v1';
const SESSION_KEY = 'adi_parva_admin_session_v1';
const SESSION_HOURS = 12;

export const DEMO_ADMIN_EMAIL = 'admin@adiparva.in';
/** Demo-only starting password. Change it from Settings → Account. Real logins come from Firebase Auth. */
export const DEMO_ADMIN_PASSWORD = 'AdiParva@2026';

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readAuth(): { email: string; hash: string | null } {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { email: DEMO_ADMIN_EMAIL, hash: null };
}

function readSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as AdminSession & { exp: number };
    if (Date.now() > s.exp) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return { uid: s.uid, email: s.email, name: s.name };
  } catch {
    return null;
  }
}

/** Write the whole store and fail loudly if the browser is out of space. */
function commit(data: StoreData) {
  try {
    saveStoreDataStrict(data);
  } catch {
    throw new Error(
      'This browser is out of storage space for demo data (photos take the most room). Remove some test products, or connect Firebase to store real products.'
    );
  }
}

const listeners = new Set<(s: AdminSession | null) => void>();
const emit = (s: AdminSession | null) => listeners.forEach((l) => l(s));

function fresh(): StoreData {
  // Always re-read so storefront and admin tabs stay in sync.
  return JSON.parse(JSON.stringify(reloadStoreData()));
}

/** Resize to max 1400px and re-encode as WebP so photos stay small. */
export async function compressImage(file: Blob, maxSide = 1400, quality = 0.82): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process this image.'))), 'image/webp', quality)
  );
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export const localBackend: AdminBackend = {
  kind: 'local',

  async signIn(email, password) {
    const auth = readAuth();
    const hash = await sha256(password);
    const expected = auth.hash ?? (await sha256(DEMO_ADMIN_PASSWORD));
    if (email.trim().toLowerCase() !== auth.email.toLowerCase() || hash !== expected) {
      throw new Error('Email or password is incorrect.');
    }
    const session: AdminSession = { uid: 'local-admin', email: auth.email, name: 'Adi Parva Admin' };
    localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, exp: Date.now() + SESSION_HOURS * 3600_000 }));
    emit(session);
    return session;
  },

  async signOut() {
    localStorage.removeItem(SESSION_KEY);
    emit(null);
  },

  onSessionChange(cb) {
    listeners.add(cb);
    cb(readSession());
    return () => listeners.delete(cb);
  },

  async changePassword(currentPassword, newPassword) {
    const auth = readAuth();
    const expected = auth.hash ?? (await sha256(DEMO_ADMIN_PASSWORD));
    if ((await sha256(currentPassword)) !== expected) throw new Error('Current password is incorrect.');
    if (newPassword.length < 8) throw new Error('New password must be at least 8 characters.');
    localStorage.setItem(AUTH_KEY, JSON.stringify({ email: auth.email, hash: await sha256(newPassword) }));
  },

  async listProducts() {
    return fresh().products;
  },

  async getProduct(id) {
    return fresh().products.find((p) => p.id === id) ?? null;
  },

  async saveProduct(product) {
    const data = fresh();
    const idx = data.products.findIndex((p) => p.id === product.id);
    if (idx > -1) data.products[idx] = product;
    else data.products.unshift(product);
    commit(data);
    return product;
  },

  async deleteProduct(id) {
    const data = fresh();
    data.products = data.products.filter((p) => p.id !== id);
    commit(data);
  },

  async uploadImage(file) {
    const small = await compressImage(file);
    return blobToDataUrl(small);
  },

  async adjustStock(productId, variantId, change, reason, note) {
    const data = fresh();
    const idx = data.products.findIndex((p) => p.id === productId);
    if (idx < 0) throw new Error('Product not found.');
    const session = readSession();
    const { product, before, after, variant } = applyStockChange(data.products[idx], variantId, change);
    data.products[idx] = product;
    data.stockMovements = [
      makeMovement(product, variant, change, before, after, reason, note, session?.uid || 'local-admin', session?.name || 'Admin'),
      ...(data.stockMovements || []),
    ].slice(0, 500);
    commit(data);
    return product;
  },

  async listStockMovements() {
    return fresh().stockMovements || [];
  },

  async listOrders() {
    return [...fresh().orders].sort((a, b) => (a.placedAt < b.placedAt ? 1 : -1));
  },

  async updateOrderStatus(id: string, status: OrderStatus, note: string): Promise<Order> {
    const data = fresh();
    const order = data.orders.find((o) => o.id === id);
    if (!order) throw new Error('Order not found.');
    order.status = status;
    order.timeline = [...(order.timeline || []), { status, at: new Date().toISOString(), note }];
    commit(data);
    return order;
  },
};

