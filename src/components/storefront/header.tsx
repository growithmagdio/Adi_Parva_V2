'use client';

import * as React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { Search, ShoppingBag, Menu, X, Heart, User, Sparkles, Gem, Crown, Home, Phone, Flower2, CircleDot } from 'lucide-react';
import { useCartStore } from '@/lib/store/use-cart-store';
import { useWishlistStore } from '@/lib/store/use-wishlist-store';
import { getInitialSeedData, getStoreData } from '@/lib/data/store';
import { ensureLiveCatalog } from '@/lib/data/live-catalog';
import { LogoLockup } from '@/components/brand/logo-lockup';

const CartSheet = dynamic(() => import('./cart-sheet').then((m) => m.CartSheet), { ssr: false });
const SearchOverlay = dynamic(() => import('./search-overlay').then((m) => m.SearchOverlay), { ssr: false });

type NavItem = { label: string; full: string; href: string; aliases?: string[] };

const primaryLinks: NavItem[] = [
  { label: 'Home', full: 'Home', href: '/' },
  { label: 'All Jewellery', full: 'All Jewellery', href: '/collections' },
];

// Short labels in the header, full collection names in the mobile drawer.
const collectionLinks: NavItem[] = [
  { label: 'Necklaces', full: 'Necklace Collection', href: '/collections/necklaces', aliases: ['/necklaces', '/collections/temple-jewellery', '/collections/temple'] },
  { label: 'Earrings', full: 'Earrings Collection', href: '/collections/earrings', aliases: ['/earrings', '/collections/jhumkas'] },
  { label: 'Bangles', full: 'Bangles Collection', href: '/collections/bangles', aliases: ['/bangles', '/collections/bangles-kada'] },
  { label: 'Bridal Accessories', full: 'Bridal Accessories Collection', href: '/collections/bridal-accessories', aliases: ['/bridal-accessories', '/collections/maang-tikka-nath', '/collections/accessories', '/collections/oddiyanam', '/collections/vaddanams', '/collections/bridal-sets', '/collections/bridal'] },
  { label: 'Brooches', full: 'Brooches Collection', href: '/collections/brooches', aliases: ['/brooches'] },
];

const storyLinks: NavItem[] = [
  { label: 'Contact', full: 'Contact', href: '/contact' },
];

const navIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  '/': Home,
  '/collections': Sparkles,
  '/collections/necklaces': Gem,
  '/collections/earrings': CircleDot,
  '/collections/bangles': CircleDot,
  '/collections/bridal-accessories': Crown,
  '/collections/brooches': Flower2,
  '/contact': Phone,
};

const announcements = ['Free shipping above INR 1,999', 'Handmade heritage jewellery', 'Premium gold-plated finish', 'COD available'];

function Diamond({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block w-[6px] h-[6px] rotate-45 bg-[#C8923A] shrink-0 ${className}`}
    />
  );
}

export function Header() {
  const pathname = usePathname();
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [announceIdx, setAnnounceIdx] = React.useState(0);
  const [mounted, setMounted] = React.useState(false);

  const cartItems = useCartStore((s) => s.items);
  const isCartOpen = useCartStore((s) => s.isCartOpen);
  const toggleCart = useCartStore((s) => s.toggleCart);
  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const [cartReady, setCartReady] = React.useState(false);
  const [searchReady, setSearchReady] = React.useState(false);

  const wishlistProductIds = useWishlistStore((s) => s.wishlistProductIds);
  const [liveProductIds, setLiveProductIds] = React.useState<Set<string>>(() => {
    const seed = getInitialSeedData().products;
    return new Set(seed.filter((p) => p.status === 'live').map((p) => p.id));
  });

  React.useEffect(() => {
    setMounted(true);
    ensureLiveCatalog().then(() => {
      const live = getStoreData().products.filter((p) => p.status === 'live');
      setLiveProductIds(new Set(live.map((p) => p.id)));
    });
  }, []);

  React.useEffect(() => {
    if (isCartOpen) setCartReady(true);
  }, [isCartOpen]);

  React.useEffect(() => {
    if (isSearchOpen) setSearchReady(true);
  }, [isSearchOpen]);

  const wishlistCount = React.useMemo(() => {
    const unique = Array.from(new Set(wishlistProductIds));
    return unique.filter((id) => liveProductIds.has(id)).length;
  }, [wishlistProductIds, liveProductIds]);

  React.useEffect(() => {
    const t = setInterval(() => setAnnounceIdx((i) => (i + 1) % announcements.length), 4000);
    return () => clearInterval(t);
  }, []);

  React.useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the drawer on navigation and lock page scroll while it is open.
  React.useEffect(() => setIsMenuOpen(false), [pathname]);
  React.useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const isActive = (item: NavItem) => {
    if (item.href === '/') return pathname === '/';
    if (pathname === item.href || item.aliases?.includes(pathname)) return true;
    return item.href !== '/collections' && pathname.startsWith(item.href + '/');
  };

  const mainNavLinks = [...primaryLinks, ...collectionLinks, ...storyLinks];

  return (
    <>
      {/* Announcement bar */}
      <aside
        aria-label="Store announcements"
        className="bg-[#3D0006] text-[#D9A85A] font-label text-[10.5px] sm:text-[11px] font-medium tracking-[0.18em] uppercase leading-[1.2] select-none"
      >
        <div className="max-w-[1360px] mx-auto px-6 lg:px-10 min-h-[34px] py-[9px] flex items-center justify-center">
          <p className="hidden md:flex items-center gap-4 whitespace-nowrap">
            {announcements.map((a, i) => (
              <React.Fragment key={a}>
                {i > 0 && <Diamond className="opacity-70" />}
                <span>{a}</span>
              </React.Fragment>
            ))}
          </p>
          <p className="md:hidden whitespace-nowrap">{announcements[announceIdx]}</p>
        </div>
      </aside>

      {/* Main header: logo, search, icons, then a category row with icons (collapses on scroll) */}
      <header
        className={`sticky top-0 z-40 bg-[#FBF6EE]/95 backdrop-blur-md border-b border-[#EADFCB] transition-shadow duration-300 ${
          isScrolled ? 'shadow-[0_8px_28px_-18px_rgba(61,0,6,0.45)]' : ''
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 h-[60px] lg:h-[64px] flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            className="lg:hidden -ml-2 w-11 h-11 flex items-center justify-center text-[#2A1B17] hover:text-[#8A5508] transition-colors"
            aria-label="Open menu"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            <Menu className="w-6 h-6 stroke-[1.6]" />
          </button>

          <LogoLockup size="sm" priority />

          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="hidden md:flex flex-1 max-w-[520px] mx-auto h-10 items-center gap-3 px-4 rounded-full border border-[#EADFCB] bg-white text-left text-[13.5px] text-[#6B5E55] hover:border-[#C8923A] transition-colors"
            aria-label="Search jewellery"
          >
            <Search className="w-4 h-4 text-[#8A5508] shrink-0" />
            <span className="truncate">Search for temple necklaces, jhumkas, bangles…</span>
          </button>

          <div className="ml-auto md:ml-0 flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="md:hidden w-11 h-11 flex items-center justify-center text-[#2A1B17] hover:text-[#8A5508] transition-colors"
              aria-label="Search jewellery"
            >
              <Search className="w-[19px] h-[19px] stroke-[1.7]" />
            </button>
            <Link
              href="/account"
              className={`hidden sm:flex w-11 h-11 items-center justify-center transition-colors ${pathname.startsWith('/account') ? 'text-[#8A5508]' : 'text-[#2A1B17] hover:text-[#8A5508]'}`}
              aria-label="My account"
            >
              <User className="w-[19px] h-[19px] stroke-[1.7]" />
            </Link>
            <Link
              href="/wishlist"
              className={`relative w-11 h-11 flex items-center justify-center transition-colors ${
                pathname === '/wishlist' ? 'text-[#8A5508]' : 'text-[#2A1B17] hover:text-[#8A5508]'
              }`}
              aria-label={`Wishlist${mounted ? `, ${wishlistCount} saved item${wishlistCount === 1 ? '' : 's'}` : ''}`}
            >
              <Heart className="w-[19px] h-[19px] stroke-[1.7]" />
              {mounted && wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#5D010A] text-[#FBF6EE] font-label text-[9.5px] font-semibold leading-[17px] text-center">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={toggleCart}
              className="relative w-11 h-11 -mr-2 flex items-center justify-center text-[#2A1B17] hover:text-[#8A5508] transition-colors"
              aria-label={`Open cart${mounted && cartCount ? `, ${cartCount} item${cartCount === 1 ? '' : 's'}` : ''}`}
            >
              <ShoppingBag className="w-[19px] h-[19px] stroke-[1.7]" />
              {mounted && cartCount > 0 && (
                <span className="absolute top-1.5 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#5D010A] text-[#FBF6EE] font-label text-[9.5px] font-semibold leading-[17px] text-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <nav
          aria-label="Main"
          className={`hidden lg:block overflow-hidden border-t border-[#EADFCB]/80 transition-[max-height,opacity] duration-300 ${
            isScrolled ? 'max-h-0 opacity-0 border-t-0' : 'max-h-[48px] opacity-100'
          }`}
        >
          <ul className="max-w-[1360px] mx-auto px-10 h-[46px] flex items-center justify-center gap-1 xl:gap-3">
            {mainNavLinks.map((item) => {
              const Icon = navIcons[item.href] ?? Sparkles;
              const active = isActive(item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`group relative h-[46px] px-3 inline-flex items-center gap-2 font-label text-[11.5px] font-medium uppercase tracking-[0.12em] transition-colors ${
                      active ? 'text-[#5D010A]' : 'text-[#2A1B17] hover:text-[#5D010A]'
                    }`}
                  >
                    <Icon className={`w-[15px] h-[15px] stroke-[1.6] ${active ? 'text-[#A96B0B]' : 'text-[#A96B0B]/80 group-hover:text-[#A96B0B]'}`} />
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute left-3 right-3 bottom-0 h-[2px] bg-[#5D010A] origin-left transition-transform duration-300 ${
                        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      {/* Drawer below 1024px, lightweight CSS transition */}
      {isMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-[60] bg-[#2A1B17]/40 lg:hidden transition-opacity duration-200"
            onClick={() => setIsMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-y-0 left-0 z-[61] w-[min(88vw,380px)] bg-[#FBF6EE] bg-dots shadow-2xl flex flex-col lg:hidden animate-in slide-in-from-left duration-200"
          >
            <div className="h-[68px] px-4 flex items-center justify-between border-b border-[#EADFCB]">
              <LogoLockup size="sm" />
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="w-11 h-11 -mr-2 flex items-center justify-center text-[#2A1B17] hover:text-[#8A5508]"
                aria-label="Close menu"
              >
                <X className="w-6 h-6 stroke-[1.6]" />
              </button>
            </div>

            <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
              <div>
                {[...primaryLinks, ...storyLinks].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center min-h-[48px] font-serif text-[21px] font-semibold border-b border-[#EADFCB]/70 ${
                      isActive(item) ? 'text-[#8A5508]' : 'text-[#2A1B17]'
                    }`}
                  >
                    {item.full}
                  </Link>
                ))}
              </div>

              <div>
                <p className="label-caps flex items-center gap-2.5 mb-1">
                  <Diamond /> Collections
                </p>
                {collectionLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between min-h-[48px] text-[16px] border-b border-[#EADFCB]/70 ${
                      isActive(item) ? 'text-[#8A5508] font-medium' : 'text-[#2A1B17]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Diamond />
                      {item.full}
                    </span>
                    <span aria-hidden="true" className="text-[#C8923A]">
                      →
                    </span>
                  </Link>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Link href="/wishlist" className="h-12 flex items-center justify-center gap-2 border border-[#EADFCB] bg-white font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A1B17]">
                  <Heart className="w-4 h-4 text-[#8A5508]" /> Wishlist {mounted ? `(${wishlistCount})` : ''}
                </Link>
                <Link href="/account" className="h-12 flex items-center justify-center gap-2 border border-[#EADFCB] bg-white font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A1B17]">
                  <User className="w-4 h-4 text-[#8A5508]" /> Account
                </Link>
              </div>
            </nav>

            <p className="px-6 py-4 border-t border-[#EADFCB] font-label text-[10px] uppercase tracking-[0.2em] text-[#6B5E55] text-center">
              Free shipping above INR 1,999 · COD available
            </p>
          </div>
        </>
      )}

      {cartReady && <CartSheet />}
      {searchReady && <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />}
    </>
  );
}
