'use client';

import * as React from 'react';
import Link from 'next/link';
import { Header } from '@/components/storefront/header';
import { Footer } from '@/components/storefront/footer';
import { ProductCard } from '@/components/storefront/product-card';
import { KolamDivider } from '@/components/storefront/kolam-divider';
import { useWishlistStore } from '@/lib/store/use-wishlist-store';
import { getInitialSeedData } from '@/lib/data/store';
import { getProducts } from '@/lib/data/queries';
import { Product } from '@/lib/data/types';
import { AlertTriangle, Heart, Sparkles } from 'lucide-react';

export default function WishlistPage() {
  const wishlistProductIds = useWishlistStore((state) => state.wishlistProductIds);
  const setWishlistIds = useWishlistStore((state) => state.setWishlistIds);

  const [allLiveProducts, setAllLiveProducts] = React.useState<Product[]>(() =>
    getInitialSeedData().products.filter((p) => p.status === 'live')
  );
  const [mounted, setMounted] = React.useState(false);
  const [removedAlert, setRemovedAlert] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    setMounted(true);

    async function syncProducts() {
      try {
        const all = await getProducts({ status: 'live' });
        if (!active || all.length === 0) return;
        setAllLiveProducts(all);

        const currentIds = Array.from(new Set(useWishlistStore.getState().wishlistProductIds));
        const liveIdSet = new Set(all.map((p) => p.id));
        const validIds = currentIds.filter((id) => liveIdSet.has(id));
        if (validIds.length !== currentIds.length) {
          setWishlistIds(validIds);
          setRemovedAlert(true);
        }
      } catch {
        // Fallback to seeded live products on read error
      }
    }

    syncProducts();
    return () => {
      active = false;
    };
  }, [setWishlistIds]);

  const savedProducts = React.useMemo(() => {
    const uniqueIds = Array.from(new Set(wishlistProductIds));
    const byId = new Map(allLiveProducts.map((p) => [p.id, p]));
    return uniqueIds
      .map((id) => byId.get(id))
      .filter((p): p is Product => Boolean(p));
  }, [allLiveProducts, wishlistProductIds]);

  const gridClass = React.useMemo(() => {
    const count = savedProducts.length;
    if (count === 1) {
      return 'grid grid-cols-1 max-w-[340px] sm:max-w-[360px] mx-auto gap-6';
    }
    if (count === 2) {
      return 'grid grid-cols-1 min-[440px]:grid-cols-2 max-w-[730px] mx-auto gap-5 sm:gap-7';
    }
    if (count === 3) {
      return 'grid grid-cols-1 min-[440px]:grid-cols-2 lg:grid-cols-3 max-w-[1100px] mx-auto gap-5 sm:gap-7';
    }
    return 'grid grid-cols-1 min-[440px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-7';
  }, [savedProducts.length]);

  const displayCount = mounted ? savedProducts.length : 0;

  return (
    <div className="min-h-screen bg-[#FBF6EE] text-[#6B5E55] flex flex-col font-sans select-none">
      <Header />

      <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 sm:px-8 py-10 sm:py-12 space-y-10 sm:space-y-12">
        {/* Breadcrumb */}
        <div className="font-label text-[11px] uppercase tracking-[0.2em] text-[#6B5E55]/80 flex items-center gap-2">
          <Link href="/" className="hover:text-[#8A5508] transition-colors">
            Home
          </Link>
          <span className="text-[#8A5508]/40">/</span>
          <span className="text-[#2A1B17] font-medium">Saved Heirlooms</span>
        </div>

        {/* Page Head */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[#EADFCB] pb-7 sm:pb-8">
          <div className="space-y-3">
            <span className="font-label text-[11px] uppercase tracking-[0.35em] text-[#8A5508] font-semibold">
              SAVED REPOSITORY
            </span>
            <h1 className="font-serif text-[34px] sm:text-[46px] font-bold text-[#2A1B17] leading-tight">
              Saved <em className="italic font-normal text-[#8A5508]">Heirlooms</em> ({displayCount})
            </h1>
          </div>
          {mounted && savedProducts.length > 0 && (
            <Link
              href="/collections"
              className="font-label text-[11px] uppercase tracking-[0.18em] text-[#5D010A] hover:text-[#8A5508] font-semibold transition-colors whitespace-nowrap"
            >
              Continue Exploring →
            </Link>
          )}
        </div>

        {removedAlert && (
          <div className="p-4 bg-[#FDF7EF] text-[#8A5508] border border-[#EADFCB] rounded-[3px] flex items-center justify-between font-sans text-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#8A5508]" />
              <span className="text-[#2A1B17]">
                An unavailable piece has been cleared from your saved heirlooms.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRemovedAlert(false)}
              className="underline ml-4 cursor-pointer font-semibold text-[#2A1B17]"
            >
              Dismiss
            </button>
          </div>
        )}

        {!mounted ? (
          <div className="grid grid-cols-1 min-[440px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-7">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/5] bg-[#F5ECDD]/60 rounded-[3px] animate-pulse border border-[#EADFCB]"
              />
            ))}
          </div>
        ) : savedProducts.length === 0 ? (
          <div className="max-w-2xl mx-auto text-center py-16 sm:py-20 px-6 sm:px-10 bg-white border border-[#EADFCB] rounded-[4px] space-y-5 shadow-[0_12px_32px_-20px_rgba(42,27,23,0.18)]">
            <div className="relative mx-auto w-20 h-20 rounded-full bg-[#FBF6EE] border border-[#C8923A]/50 flex items-center justify-center">
              <Heart className="w-8 h-8 text-[#8A5508] stroke-[1.5]" />
              <Sparkles className="w-4 h-4 text-[#5D010A] absolute top-3 right-3" />
            </div>
            <KolamDivider />
            <div className="space-y-2">
              <h2 className="font-serif text-[28px] sm:text-[32px] font-bold text-[#2A1B17]">
                Your Wishlist is Empty
              </h2>
              <p className="font-sans text-[14.5px] sm:text-[15px] text-[#6B5E55] max-w-md mx-auto leading-relaxed">
                Discover timeless jewellery and save your favourite pieces.
              </p>
            </div>
            <div className="pt-2">
              <Link
                href="/collections"
                className="h-11 px-7 bg-[#5D010A] text-[#FBF6EE] hover:bg-[#3D0006] font-label text-[11px] font-semibold uppercase tracking-[0.2em] inline-flex items-center justify-center rounded-[2px] transition-colors"
              >
                Explore Collections
              </Link>
            </div>
          </div>
        ) : (
          <div className={gridClass}>
            {savedProducts.map((p) => (
              <ProductCard key={p.id} product={p} mode="wishlist" />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
