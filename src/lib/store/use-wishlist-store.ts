'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WishlistStoreState {
  wishlistProductIds: string[];
  toggleWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  setWishlistIds: (productIds: string[]) => void;
  isInWishlist: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistStoreState>()(
  persist(
    (set, get) => ({
      wishlistProductIds: ['prod-maharani-necklace'],
      toggleWishlist: (productId) => {
        const current = Array.from(new Set(get().wishlistProductIds));
        if (current.includes(productId)) {
          set({ wishlistProductIds: current.filter((id) => id !== productId) });
        } else {
          set({ wishlistProductIds: [...current, productId] });
        }
      },
      removeFromWishlist: (productId) => {
        const current = get().wishlistProductIds;
        if (!current.includes(productId)) return;
        set({ wishlistProductIds: Array.from(new Set(current)).filter((id) => id !== productId) });
      },
      setWishlistIds: (productIds) => {
        set({ wishlistProductIds: Array.from(new Set(productIds)) });
      },
      isInWishlist: (productId) => get().wishlistProductIds.includes(productId),
    }),
    {
      name: 'adi_parva_wishlist_v1',
    }
  )
);
