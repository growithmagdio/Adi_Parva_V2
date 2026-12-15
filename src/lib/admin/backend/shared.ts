import type { Product, ProductVariant, StockMovement } from '@/lib/data/types';

export function applyStockChange(p: Product, variantId: string, change: number) {
  const product: Product = { ...p, variants: p.variants.map((v) => ({ ...v })) };
  if (product.variants.length === 0) {
    product.variants = [
      { id: `var-${product.id}`, label: product.materialFinish || 'Standard', metal: product.materialFinish || 'Gold Plated', priceDelta: 0, stock: product.totalStock || 0, sku: product.code || product.id },
    ];
  }
  const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];
  const before = variant.stock;
  const after = Math.max(0, before + change);
  variant.stock = after;
  product.totalStock = product.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
  return { product, before, after, variant };
}

export function makeMovement(
  product: Product,
  variant: ProductVariant,
  change: number,
  before: number,
  after: number,
  reason: StockMovement['reason'],
  note: string,
  adminUid: string,
  adminName: string
): StockMovement {
  return {
    id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    productId: product.id,
    productCode: product.code || '',
    productName: product.name,
    variantId: variant.id,
    variantLabel: variant.label,
    changeQty: after - before,
    stockBefore: before,
    stockAfter: after,
    reason,
    note: note || undefined,
    adminUid,
    adminName,
    createdAt: new Date().toISOString(),
  };
}
