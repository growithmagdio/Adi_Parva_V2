'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X } from 'lucide-react';
import { Coupon } from '@/lib/data/types';
import { useCartStore } from '@/lib/store/use-cart-store';

export interface CartSheetProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function CartSheet({ isOpen: propIsOpen, onClose: propOnClose }: CartSheetProps) {
  const storeIsCartOpen = useCartStore((state) => state.isCartOpen);
  const closeCart = useCartStore((state) => state.closeCart);
  const cartItems = useCartStore((state) => state.items);
  const updateQty = useCartStore((state) => state.updateQty);
  const removeItem = useCartStore((state) => state.removeItem);

  const isOpen = propIsOpen !== undefined ? propIsOpen : storeIsCartOpen;
  const handleClose = propOnClose || closeCart;

  const [couponCode, setCouponCode] = React.useState('');
  const [appliedCoupon, setAppliedCoupon] = React.useState<Coupon | null>(null);
  const [couponError, setCouponError] = React.useState('');

  // Lock background scrolling and support Escape key while drawer is open
  React.useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, handleClose]);

  const totalQty = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  // Clear coupon automatically if cart becomes empty or subtotal falls below minimum order
  React.useEffect(() => {
    if (!appliedCoupon) return;
    if (cartItems.length === 0 || (appliedCoupon.minOrder && subtotal < appliedCoupon.minOrder)) {
      setAppliedCoupon(null);
    }
  }, [appliedCoupon, cartItems.length, subtotal]);

  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percent') {
      discount = Math.round((subtotal * appliedCoupon.value) / 100);
      if (appliedCoupon.maxDiscount && discount > appliedCoupon.maxDiscount) {
        discount = appliedCoupon.maxDiscount;
      }
    } else {
      discount = appliedCoupon.value;
    }
  }

  const FREE_SHIPPING_THRESHOLD = 1999;
  const isFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
  const amountNeededForFreeShipping = FREE_SHIPPING_THRESHOLD - subtotal;
  const shipping = isFreeShipping ? 0 : 450;
  const total = Math.max(0, subtotal - discount + shipping);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setCouponError('');

    const { validateCoupon } = await import('@/lib/data/queries');
    const res = await validateCoupon(couponCode, subtotal);
    if (!res.valid) {
      setCouponError(res.message || 'Invalid coupon code.');
    } else if (res.coupon) {
      setAppliedCoupon(res.coupon);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      {/* Subtle Overlay keeping remaining website visible behind the drawer */}
      <div
        className="fixed inset-0 bg-[#2A1B17]/35 backdrop-blur-[1px] transition-opacity duration-200"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Right-side Drawer Container: full width on mobile, ~30% desktop width (380px min, 540px max) */}
      <div className="fixed inset-y-0 right-0 flex max-w-full w-full md:w-[30vw] md:min-w-[380px] md:max-w-[540px] pointer-events-none">
        <aside
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto w-full h-full bg-white border-l border-[#C8923A]/40 flex flex-col text-[#2A1B17] shadow-2xl transition-transform duration-300 ease-out"
        >
              {/* Fixed Drawer Header */}
              <div className="shrink-0 px-6 py-5 border-b border-[#C8923A]/30 flex items-center justify-between bg-white">
                <span className="font-label text-[11px] uppercase tracking-[0.25em] text-[#8A5508] font-semibold">
                  SHOPPING BAG ({totalQty})
                </span>

                <button
                  type="button"
                  onClick={handleClose}
                  className="text-[#2A1B17] hover:text-[#8A5508] transition-colors p-1.5 -mr-1.5 cursor-pointer"
                  aria-label="Close cart sheet"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Free Shipping Progress Indicator */}
              {cartItems.length > 0 && (
                <div className="shrink-0 px-6 py-3 bg-white border-b border-[#EADFCB] text-center font-sans text-xs">
                  {isFreeShipping ? (
                    <span className="text-emerald-600 font-medium">✓ You qualify for free express delivery</span>
                  ) : (
                    <span className="text-[#6B5E55] font-medium">
                      Add ₹{amountNeededForFreeShipping.toLocaleString('en-IN')} more for free shipping
                    </span>
                  )}
                </div>
              )}

              {/* Scrollable Product List */}
              <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6 divide-y divide-[#C8923A]/20">
                {cartItems.length === 0 ? (
                  <div className="py-20 text-center space-y-4">
                    <p className="font-serif text-2xl text-[#2A1B17]">Your bag is currently empty.</p>
                    <p className="font-sans text-xs text-[#6B5E55] font-medium">
                      Discover handcrafted temple jewellery in our collection.
                    </p>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="font-label text-[11px] uppercase tracking-[0.2em] text-[#8A5508] hover:text-[#2A1B17] pt-4 font-semibold cursor-pointer transition-colors"
                    >
                      START EXPLORING →
                    </button>
                  </div>
                ) : (
                  cartItems.map((item) => {
                    const plateNo = `PLATE AP-${String(
                      (Math.abs(item.productId.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 800) + 100
                    ).padStart(4, '0')}`;
                    return (
                      <div key={`${item.productId}-${item.variantId}`} className="pt-6 first:pt-0 flex gap-4">
                        <div className="relative w-16 aspect-[3/4] bg-white rounded-[2px] overflow-hidden border border-[#C8923A]/40 shrink-0">
                          <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="font-label text-[9px] uppercase tracking-[0.2em] text-[#8A5508] font-semibold">
                            {plateNo}
                          </div>
                          <h4 className="font-serif text-base text-[#2A1B17] leading-tight font-normal">
                            {item.name}
                          </h4>
                          <div className="font-sans text-xs text-[#6B5E55] font-medium">{item.variantLabel}</div>
                          <div className="flex items-center justify-between pt-2">
                            <div className="flex items-center border border-[#C8923A]/50 rounded-[2px] h-7 bg-white">
                              <button
                                type="button"
                                onClick={() => updateQty(item.productId, item.variantId, Math.max(1, item.qty - 1))}
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="w-6 h-full flex items-center justify-center text-xs text-[#2A1B17] hover:bg-[#F5ECDD] cursor-pointer transition-colors"
                              >
                                -
                              </button>
                              <span className="w-6 text-center font-sans text-xs text-[#2A1B17] font-semibold tabular-nums">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.productId, item.variantId, item.qty + 1)}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="w-6 h-full flex items-center justify-center text-xs text-[#2A1B17] hover:bg-[#F5ECDD] cursor-pointer transition-colors"
                              >
                                +
                              </button>
                            </div>
                            <span className="font-sans text-sm font-semibold text-[#2A1B17] tabular-nums">
                              ₹{(item.price * item.qty).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.variantId)}
                          className="self-start text-[#6B5E55] hover:text-[#5D010A] p-1 transition-colors cursor-pointer"
                          aria-label={`Remove ${item.name}`}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Fixed Bottom Summary & CTA */}
              {cartItems.length > 0 && (
                <div className="shrink-0 p-6 border-t border-[#C8923A]/30 bg-white space-y-4">
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Coupon Code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 bg-white border border-[#C8923A]/40 px-3 py-2 text-xs text-[#2A1B17] placeholder:text-[#6B5E55]/70 rounded-[2px] outline-none uppercase tracking-wider font-label focus:border-[#C8923A] focus:ring-1 focus:ring-[#C8923A]"
                    />
                    <button
                      type="submit"
                      className="px-4 border border-[#5D010A] bg-[#5D010A] text-[#FBF6EE] font-label text-[10px] uppercase tracking-[0.2em] font-semibold rounded-[2px] hover:bg-[#3D0006] hover:border-[#3D0006] cursor-pointer transition-all shadow-sm"
                    >
                      APPLY
                    </button>
                  </form>
                  {couponError && <p className="text-xs text-[#B3261E]">{couponError}</p>}
                  {appliedCoupon && (
                    <div className="flex items-center justify-between text-xs text-emerald-700 bg-emerald-50/70 border border-emerald-200 px-3 py-1.5 rounded-[2px]">
                      <span>
                        Coupon <strong>{appliedCoupon.code}</strong> applied
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponCode('');
                        }}
                        className="underline hover:text-[#2A1B17] cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  <div className="space-y-2 font-sans text-xs text-[#2A1B17]">
                    <div className="flex justify-between font-medium">
                      <span className="text-[#6B5E55]">Subtotal</span>
                      <span className="text-[#2A1B17] font-bold tabular-nums">
                        ₹{subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-600 font-semibold">
                        <span>Offer Discount</span>
                        <span className="tabular-nums">−₹{discount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    {!isFreeShipping && (
                      <div className="flex justify-between font-medium">
                        <span className="text-[#6B5E55]">Express Shipping</span>
                        <span className="text-[#2A1B17] font-semibold tabular-nums">
                          ₹{shipping.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between font-serif text-lg text-[#2A1B17] border-t border-[#EADFCB] pt-2">
                      <span>Total</span>
                      <span className="tabular-nums font-bold text-[#5D010A]">
                        ₹{total.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <Link
                    href="/checkout"
                    onClick={handleClose}
                    className="w-full h-12 bg-[#5D010A] text-[#FBF6EE] border border-[#5D010A] hover:bg-[#3D0006] hover:border-[#3D0006] font-label text-xs uppercase tracking-[0.22em] font-semibold flex items-center justify-center rounded-[2px] shadow-lg transition-all cursor-pointer"
                  >
                    PROCEED TO CHECKOUT
                  </Link>
                </div>
              )}
            </aside>
          </div>
        </div>
  );
}
