'use client';

import * as React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Heart, Check, Eye, X, ArrowRight } from 'lucide-react';
import { Product } from '@/lib/data/types';
import { useCartStore } from '@/lib/store/use-cart-store';
import { useWishlistStore } from '@/lib/store/use-wishlist-store';
import { ImageWithFallback } from '@/components/ui/image-with-fallback';

const VariantPickerSheet = dynamic(
  () => import('./variant-picker-sheet').then((m) => m.VariantPickerSheet),
  { ssr: false }
);

export interface ProductCardProps {
  product: Product;
  categoryName?: string;
  showRating?: boolean;
  mode?: 'catalog' | 'wishlist';
  priority?: boolean;
}

function goldDetails(product: Product) {
  const spec = (re: RegExp) => product.specs?.find((sp) => re.test(sp.label))?.value;
  if (product.materialFinish) {
    const weightRaw = product.weightGrams ? `${product.weightGrams} g` : spec(/weight/i);
    const weight = weightRaw ? weightRaw.replace(/\s*grams?/i, ' g') : '';
    return [product.materialFinish, weight].filter(Boolean);
  }
  const metal = spec(/metal|purity/i) || product.baseMetal || '';
  if (product.collection === 'brooches') return [metal].filter(Boolean);
  const purity = /22\s?K/i.test(metal) ? '22K' : /18\s?K/i.test(metal) ? '18K' : '';
  const weightRaw = product.weightGrams ? `${product.weightGrams} g` : spec(/weight/i);
  const weight = weightRaw ? weightRaw.replace(/\s*grams?/i, ' g') : '';
  const making = spec(/making/i) || (product.craftTime ? `${product.craftTime} making` : '');
  return [purity, weight, making].filter(Boolean);
}

export function ProductCard({ product, mode = 'catalog', priority = false }: ProductCardProps) {
  const router = useRouter();
  const [isAdded, setIsAdded] = React.useState(false);
  const [isVariantSheetOpen, setIsVariantSheetOpen] = React.useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = React.useState(false);

  React.useEffect(() => {
    if (!isQuickViewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsQuickViewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isQuickViewOpen]);

  const addItem = useCartStore((state) => state.addItem);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const removeFromWishlist = useWishlistStore((state) => state.removeFromWishlist);
  const isWishlisted = useWishlistStore((state) => state.isInWishlist(product.id));

  const mainImage =
    product.images?.find((img) => Boolean(img && img.trim())) ||
    '/images/products/maharani-temple-necklace-1.jpg';
  const fallbackImage =
    product.collection === 'bridal-accessories'
      ? '/images/categories/accessories-hd.jpg'
      : '/images/products/maharani-temple-necklace-1.jpg';

  const discountPercent = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const plateNo =
    product.plateNumber ||
    `PLATE AP-${String(Math.abs(product.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 800 + 100).padStart(4, '0')}`;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const variant = product.variants[0] || {
      id: 'default-variant',
      label: '22K Gold Standard',
    };

    addItem({
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      image: mainImage,
      price: product.price,
      variantLabel: variant.label,
    });

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (product.totalStock === 0) return;

    if (product.variants && product.variants.length > 1) {
      setIsVariantSheetOpen(true);
    } else {
      const variantId = product.variants?.[0]?.id || 'default-variant';
      router.push(
        `/checkout?buyNow=${product.id}&slug=${product.slug}&variant=${variantId}&qty=1&from=${encodeURIComponent(`/piece/${product.slug}`)}`
      );
    }
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleMoveToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.totalStock === 0) return;

    const variant = product.variants[0] || {
      id: 'default-variant',
      label: '22K Gold Standard',
    };

    addItem({
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      image: mainImage,
      price: product.price,
      variantLabel: variant.label,
    });
    removeFromWishlist(product.id);
  };

  const isSoldOut = product.totalStock === 0;

  const details = goldDetails(product);
  const rating = product.rating ? product.rating.toFixed(1) : '5.0';

  return (
    <>
      <div className="group relative flex flex-col bg-white border border-[#EADFCB] rounded-[3px] overflow-hidden transition-shadow duration-300 hover:shadow-[0_16px_34px_-20px_rgba(42,27,23,0.4)]">
        <Link href={`/piece/${product.slug}`} className="block relative aspect-[4/5] bg-[#101B3A] overflow-hidden">
          <ImageWithFallback
            src={mainImage}
            fallbackSrc={fallbackImage}
            titleText={product.name}
            alt={product.name}
            fill
            priority={priority}
            loading={priority ? 'eager' : 'lazy'}
            sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
          />
          <div className="absolute inset-[6px] pointer-events-none border border-[#C8923A]/60" aria-hidden="true" />

          {isSoldOut ? (
            <span className="absolute top-3 left-3 px-2 py-1 font-label text-[9.5px] font-semibold uppercase tracking-[0.12em] bg-[#2A1B17] text-[#FBF6EE]">
              Sold out
            </span>
          ) : product.collectionTag === 'New arrival' ? (
            <span className="absolute top-3 left-3 px-2 py-1 font-label text-[9.5px] font-semibold uppercase tracking-[0.12em] bg-[#FBF6EE] text-[#5D010A] border border-[#C8923A]/50">
              New Arrival
            </span>
          ) : product.collectionTag === 'Bestseller' ? (
            <span className="absolute top-3 left-3 px-2 py-1 font-label text-[9.5px] font-semibold uppercase tracking-[0.12em] bg-[#5D010A] text-[#FBF6EE]">
              Best Seller
            </span>
          ) : discountPercent > 0 ? (
            <span className="absolute top-3 left-3 px-2 py-1 font-label text-[9.5px] font-semibold uppercase tracking-[0.12em] bg-[#5D010A] text-[#FBF6EE]">
              {discountPercent}% off
            </span>
          ) : product.totalStock <= (product.lowStockThreshold ?? 3) ? (
            <span className="absolute top-3 left-3 px-2 py-1 font-label text-[9.5px] font-semibold uppercase tracking-[0.12em] bg-[#FBF6EE] text-[#5D010A]">
              Only {product.totalStock} left
            </span>
          ) : null}
        </Link>

        <div className="absolute top-2 right-2 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={isWishlisted}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-[#FBF6EE]/95 text-[#5D010A] hover:text-[#3D0006] shadow-sm cursor-pointer transition-colors"
          >
            <Heart className={`w-4 h-4 stroke-[1.8] ${isWishlisted ? 'fill-[#5D010A]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsQuickViewOpen(true);
            }}
            aria-label={`Quick view ${product.name}`}
            title="Quick View"
            className="w-9 h-9 flex items-center justify-center rounded-full bg-[#FBF6EE]/95 text-[#5D010A] hover:text-[#3D0006] shadow-sm cursor-pointer transition-colors"
          >
            <Eye className="w-4 h-4 stroke-[1.8]" />
          </button>
        </div>

        <div className="p-3 sm:p-4 flex flex-col flex-1">
          <p className="font-label text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A5508]">{plateNo}</p>
          <Link href={`/piece/${product.slug}`} className="mt-1 block">
            <h3 className="font-serif text-[15px] sm:text-[17px] font-semibold leading-snug text-[#2A1B17] line-clamp-2 group-hover:text-[#5D010A]">
              {product.name}
            </h3>
          </Link>

          {details.length > 0 && (
            <p className="mt-1.5 text-[12px] sm:text-[12.5px] text-[#6B5E55] leading-snug">{details.join(' · ')}</p>
          )}

          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-serif text-[16px] sm:text-[18px] font-bold text-[#5D010A] tabular-nums">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <>
                <span className="text-[12.5px] text-[#6B5E55] line-through tabular-nums">
                  ₹{product.compareAtPrice.toLocaleString('en-IN')}
                </span>
                {discountPercent > 0 && (
                  <span className="font-label text-[10px] font-semibold uppercase tracking-[0.08em] text-[#5D010A] bg-[#F5ECDD] border border-[#C8923A]/40 px-1.5 py-0.5 rounded-[2px]">
                    {discountPercent}% off
                  </span>
                )}
              </>
            )}
          </div>

          {(product.reviewCount ?? 0) > 0 && (
          <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[#6B5E55]">
            <span className="text-[#8A5508]" aria-hidden="true">★</span>
            <span>
              {rating} <span className="sr-only">out of 5,</span>({product.reviewCount || 0}
              <span className="sr-only"> reviews</span>)
            </span>
          </p>
          )}

          <div className="mt-auto pt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {mode === 'wishlist' ? (
              isSoldOut ? (
                <>
                  <button
                    disabled
                    className="h-11 border border-[#EADFCB] bg-[#F5ECDD] text-[#6B5E55] font-label text-[10px] font-semibold uppercase tracking-[0.1em] rounded-[2px] cursor-not-allowed"
                  >
                    Sold out
                  </button>
                  <Link
                    href={`/piece/${product.slug}`}
                    className="h-11 inline-flex items-center justify-center bg-[#5D010A] text-[#FBF6EE] hover:bg-[#3D0006] font-label text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-[0.1em] rounded-[2px] transition-colors"
                  >
                    View Details
                  </Link>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleMoveToCart}
                    className="h-11 inline-flex items-center justify-center gap-1.5 border border-[#8A5508] text-[#5D010A] hover:bg-[#F5ECDD] font-label text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors cursor-pointer"
                  >
                    Move to Cart
                  </button>
                  <Link
                    href={`/piece/${product.slug}`}
                    className="h-11 inline-flex items-center justify-center bg-[#5D010A] text-[#FBF6EE] hover:bg-[#3D0006] font-label text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-[0.08em] rounded-[2px] transition-colors"
                  >
                    View Details
                  </Link>
                </>
              )
            ) : isSoldOut ? (
              <button disabled className="sm:col-span-2 h-11 border border-[#EADFCB] bg-[#F5ECDD] text-[#6B5E55] font-label text-[10.5px] font-semibold uppercase tracking-[0.14em] cursor-not-allowed">
                Sold out
              </button>
            ) : (
              <>
                <button
                  onClick={handleQuickAdd}
                  className="h-11 inline-flex items-center justify-center gap-1.5 border border-[#8A5508] text-[#5D010A] hover:bg-[#F5ECDD] font-label text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-[0.1em] rounded-[2px] transition-colors"
                >
                  {isAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Added
                    </>
                  ) : (
                    'Add to Cart'
                  )}
                </button>
                <button
                  onClick={handleBuyNow}
                  className="h-11 inline-flex items-center justify-center bg-[#5D010A] text-[#FBF6EE] hover:bg-[#3D0006] font-label text-[10px] sm:text-[10.5px] font-semibold uppercase tracking-[0.1em] rounded-[2px] transition-colors"
                >
                  Buy Now
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Variant Picker Sheet for Multi-Variant Products (loaded on demand) */}
      {isVariantSheetOpen && (
        <VariantPickerSheet
          product={product}
          isOpen={isVariantSheetOpen}
          onClose={() => setIsVariantSheetOpen(false)}
        />
      )}

      {/* Quick View Modal */}
      {isQuickViewOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#2A1B17]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsQuickViewOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${product.name}`}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-[#FBF6EE] border border-[#C8923A]/50 rounded-[4px] overflow-hidden shadow-2xl grid grid-cols-1 sm:grid-cols-2"
          >
            <button
              type="button"
              onClick={() => setIsQuickViewOpen(false)}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[#FBF6EE]/90 border border-[#EADFCB] flex items-center justify-center text-[#2A1B17] hover:text-[#5D010A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative aspect-[4/5] bg-[#101B3A]">
              <ImageWithFallback
                src={mainImage}
                fallbackSrc={fallbackImage}
                titleText={product.name}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 100vw, 340px"
                className="object-cover"
              />
              <div className="absolute inset-[6px] pointer-events-none border border-[#C8923A]/50" aria-hidden="true" />
            </div>

            <div className="p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <p className="font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A5508]">
                  {plateNo}
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#2A1B17] leading-snug pr-6">
                  {product.name}
                </h3>
                {details.length > 0 && (
                  <p className="text-xs font-medium text-[#6B5E55]">{details.join(' · ')}</p>
                )}
                <div className="flex items-baseline gap-2.5 pt-1">
                  <span className="font-serif text-2xl font-bold text-[#5D010A] tabular-nums">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  {product.compareAtPrice && (
                    <span className="text-sm text-[#6B5E55] line-through tabular-nums">
                      ₹{product.compareAtPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#6B5E55] leading-relaxed pt-1">
                  {product.shortDescription}
                </p>
                {product.artisanCluster && (
                  <p className="text-xs text-[#6B5E55]">
                    <strong className="text-[#2A1B17]">Craft Origin:</strong> {product.artisanCluster}
                  </p>
                )}
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[#EADFCB]">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={isSoldOut}
                    onClick={handleQuickAdd}
                    className="h-10 border border-[#8A5508] text-[#5D010A] hover:bg-[#F5ECDD] font-label text-[10.5px] font-semibold uppercase tracking-[0.12em] rounded-[2px] cursor-pointer disabled:opacity-50"
                  >
                    {isAdded ? 'Added' : 'Add to Cart'}
                  </button>
                  <button
                    type="button"
                    disabled={isSoldOut}
                    onClick={handleBuyNow}
                    className="h-10 bg-[#5D010A] text-[#FBF6EE] hover:bg-[#3D0006] font-label text-[10.5px] font-semibold uppercase tracking-[0.12em] rounded-[2px] cursor-pointer disabled:opacity-50"
                  >
                    {isSoldOut ? 'Sold Out' : 'Buy Now'}
                  </button>
                </div>
                <Link
                  href={`/piece/${product.slug}`}
                  onClick={() => setIsQuickViewOpen(false)}
                  className="h-10 w-full inline-flex items-center justify-center gap-1.5 bg-[#F5ECDD] text-[#2A1B17] hover:text-[#5D010A] border border-[#EADFCB] font-label text-[10.5px] font-semibold uppercase tracking-[0.14em] rounded-[2px] transition-colors"
                >
                  <span>View Product Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
