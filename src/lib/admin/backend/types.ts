import type { Order, OrderStatus, Product, StockMovement } from '@/lib/data/types';

export interface AdminSession {
  uid: string;
  email: string;
  name: string;
}

/**
 * Everything the admin portal needs from a backend. Two implementations:
 *  - local: demo mode, data in this browser's localStorage (no server)
 *  - firebase: Firebase Auth + Firestore + Storage (switch on with env vars)
 * The portal only ever talks to this interface, so moving to Firebase is a config change.
 */
export interface AdminBackend {
  readonly kind: 'local' | 'firebase';

  // Auth
  signIn(email: string, password: string): Promise<AdminSession>;
  signOut(): Promise<void>;
  onSessionChange(cb: (s: AdminSession | null) => void): () => void;
  changePassword(currentPassword: string, newPassword: string): Promise<void>;

  // Products
  listProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  saveProduct(product: Product): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  uploadImage(file: Blob, productId: string): Promise<string>;

  // Stock
  adjustStock(productId: string, variantId: string, change: number, reason: StockMovement['reason'], note: string): Promise<Product>;
  listStockMovements(): Promise<StockMovement[]>;

  // Orders
  listOrders(): Promise<Order[]>;
  updateOrderStatus(id: string, status: OrderStatus, note: string): Promise<Order>;
}
