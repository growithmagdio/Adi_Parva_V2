'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Header } from '@/components/storefront/header';
import { Footer } from '@/components/storefront/footer';
import { ProductCard } from '@/components/storefront/product-card';
import { GopuramArch } from '@/components/storefront/gopuram-arch';
import { KolamDivider } from '@/components/storefront/kolam-divider';
import { getProductBySlug, getProducts } from '@/lib/data/queries';
import { getInitialSeedData } from '@/lib/data/store';
import { Product, ProductVariant } from '@/lib/data/types';
import { useCartStore } from '@/lib/store/use-cart-store';
import { useWishlistStore } from '@/lib/store/use-wishlist-store';
import { Heart, Check, MessageSquare, ShieldCheck, Truck, RotateCcw, Award, Zap, AlertCircle } from 'lucide-react';
import { getSiteConfig } from '@/lib/config/site-config';


const SWATCHES: Record<string, string> = {
  'antique gold': 'linear-gradient(135deg,#8A5A12,#C8923A 55%,#6E4510)',
  gold: 'linear-gradient(135deg,#B8862B,#F1CF7A 55%,#A8731C)',
  'matte gold': 'linear-gradient(135deg,#A8803A,#D9B46A)',
  'rose gold': 'linear-gradient(135deg,#B76E5B,#E8B4A0)',
  silver: 'linear-gradient(135deg,#9EA3A8,#E6E8EA 55%,#8C9196)',
  'ruby red': 'radial-gradient(circle at 35% 35%,#E0404E,#8E0E1C)',
  'emerald green': 'radial-gradient(circle at 35% 35%,#3DBE7A,#0D5A34)',
  white: 'radial-gradient(circle at 35% 35%,#FFFFFF,#D8DCE2)',
  pearl: 'radial-gradient(circle at 35% 35%,#FFFDF7,#E5DCCB)',
  blue: 'radial-gradient(circle at 35% 35%,#4A7BE0,#16357E)',
  pink: 'radial-gradient(circle at 35% 35%,#F2A0BE,#C24C7A)',
  purple: 'radial-gradient(circle at 35% 35%,#A774D9,#5A2A8A)',
  champagne: 'radial-gradient(circle at 35% 35%,#F3DDB0,#C9A36A)',
  black: 'radial-gradient(circle at 35% 35%,#555,#111)',
  multicolour: 'conic-gradient(#C0392B,#E67E22,#F1C40F,#27AE60,#2980B9,#8E44AD,#C0392B)',
};
function colourSwatch(name: string) {
  return SWATCHES[name.trim().toLowerCase()] || '#D9A85A';
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || '';
  const siteConfig = getSiteConfig();

  const [product, setProduct] = React.useState<Product | null>(() => {
    if (!slug) return null;
    const store = getInitialSeedData();
    return store.products.find((p) => p.slug === slug || p.id === slug) || null;
  });

  const [related, setRelated] = React.useState<Product[]>(() => {
    if (!slug) return [];
    const store = getInitialSeedData();
    const item = store.products.find((p) => p.slug === slug || p.id === slug);
    if (item) {
      const live = store.products.filter((p) => p.status === 'live');
      const rel = live.filter((p) => p.id !== item.id && p.categoryId === item.categoryId).slice(0, 4);
      return rel.length > 0 ? rel : live.filter((p) => p.id !== item.id).slice(0, 4);
    }
    return [];
  });

  const [selectedImage, setSelectedImage] = React.useState<string>(() => {
    if (!slug) return '/images/products/maharani-temple-necklace-1.jpg';
    const store = getInitialSeedData();
    const item = store.products.find((p) => p.slug === slug || p.id === slug);
    if (item?.images?.length) return item.images[0];
    return '/images/products/maharani-temple-necklace-1.jpg';
  });

  const [selectedVariantId, setSelectedVariantId] = React.useState<string>(() => {
    if (!slug) return '';
    const store = getInitialSeedData();
    const item = store.products.find((p) => p.slug === slug || p.id === slug);
    if (item?.variants?.length) return item.variants[0].id;
    return '';
  });

  const [qty, setQty] = React.useState(1);
  const [activeTab, setActiveTab] = React.useState<'description' | 'details' | 'reviews' | 'shipping'>('description');
  const [isAdded, setIsAdded] = React.useState(false);
  const [variantError, setVariantError] = React.useState<string>('');
  const [selectedColour, setSelectedColour] = React.useState<string>('');
  const [loading, setLoading] = React.useState<boolean>(false);

  const addItem = useCartStore((state) => state.addItem);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const isWishlisted = useWishlistStore((state) => (product ? state.isInWishlist(product.id) : false));

  React.useEffect(() => {
    async function loadData() {
      if (!slug) return;
      const item = await getProductBySlug(slug);

      if (item && item.status === 'live') {
        setProduct(item);
        if (item.images && item.images.length > 0) {
          setSelectedImage(item.images[0]);
        }
        if (item.variants && item.variants.length > 0) {
          setSelectedVariantId(item.variants[0].id);
        }

        const all = await getProducts({ status: 'live' });
        const rel = all.filter((p) => p.id !== item.id && p.categoryId === item.categoryId).slice(0, 4);
        setRelated(rel.length > 0 ? rel : all.filter((p) => p.id !== item.id).slice(0, 4));
      } else {
        setProduct(null);
      }
      setLoading(false);
    }
    loadData();
  }, [slug]);

  React.useEffect(() => {
    if (product?.name) {
      document.title = `${product.name} | ADI PARVA`;
    } else {
      document.title = 'ADI PARVA — The Temple of Tradition';
    }
  }, [product]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBF6EE] text-[#2A1B17] flex flex-col font-sans">
        <Header />
        <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 sm:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-6 aspect-[3/4] bg-[#F5ECDD] animate-pulse rounded-[4px]" />
            <div className="lg:col-span-6 space-y-6">
              <div className="h-4 w-1/3 bg-[#F5ECDD] animate-pulse" />
              <div className="h-10 w-3/4 bg-[#F5ECDD] animate-pulse" />
              <div className="h-8 w-1/2 bg-[#F5ECDD] animate-pulse" />
              <div className="h-48 w-full bg-[#F5ECDD] animate-pulse" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FBF6EE] text-[#2A1B17] flex flex-col font-sans">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center p-16 text-center space-y-4">
          <KolamDivider />
          <h2 className="font-serif text-3xl text-[#2A1B17]">Piece Not Found</h2>
          <p className="text-sm text-[#6B5E55]">The requested heritage piece is no longer in the active collection.</p>
          <Link
            href="/collections"
            className="h-11 px-7 bg-[#5D010A] text-[#FBF6EE] font-label text-xs uppercase tracking-[0.2em] inline-flex items-center justify-center rounded-[2px] font-semibold hover:bg-[#3D0006] transition-colors"
          >
            RETURN TO COLLECTION
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  const discountPercent = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const plateNo =
    product.plateNumber ||
    `PLATE AP-${String(Math.abs(product.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 800 + 100).padStart(4, '0')}`;

  const isSoldOut = product.totalStock === 0 || (selectedVariant && selectedVariant.stock === 0);

  const handleAddToCart = () => {
    if (!selectedVariantId && product.variants.length > 0) {
      setVariantError('Please select an option before adding to cart.');
      return;
    }
    setVariantError('');

    addItem({
      productId: product.id,
      variantId: selectedVariant?.id || 'default-variant',
      name: product.name,
      image: selectedImage,
      price: product.price + (selectedVariant?.priceDelta || 0),
      variantLabel: [selectedVariant?.label || 'Standard', selectedColour ? `Colour: ${selectedColour}` : ''].filter(Boolean).join(' · '),
      qty,
    });

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1800);
  };

  const handleBuyNow = () => {
    if (!selectedVariantId && product.variants.length > 0) {
      setVariantError('Select an option before proceeding to Buy Now.');
      return;
    }
    setVariantError('');

    const variantId = selectedVariant?.id || 'default-variant';
    router.push(
      `/checkout?buyNow=${product.id}&slug=${product.slug}&variant=${variantId}&qty=${qty}&from=${encodeURIComponent(`/piece/${product.slug}`)}`
    );
  };

  const handleWhatsAppOrder = () => {
    if (!product || !siteConfig.isWhatsAppEnabled) return;
    const text = encodeURIComponent(
      `Greetings Adi Parva Atelier, I wish to inquire about this piece:\n\n*Product:* ${product.name}\n*Identifier:* ${plateNo}\n*Price:* ₹${(product.price + (selectedVariant?.priceDelta || 0)).toLocaleString('en-IN')}\n\nKindly assist with reservation.`
    );
    window.open(`https://wa.me/${siteConfig.whatsappNumber}?text=${text}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#FBF6EE] text-[#2A1B17] flex flex-col font-sans selection:bg-[#5D010A] selection:text-[#FBF6EE]">
      <Header />

      <main className="flex-1 pb-24 lg:pb-0">
        {/* Breadcrumb Navigation */}
        <div className="bg-[#F5ECDD]/60 border-b border-[#EADFCB] py-3.5 px-6 sm:px-8">
          <div className="max-w-[1440px] mx-auto text-[11px] uppercase tracking-[0.2em] text-[#8A5508] font-semibold flex items-center gap-2 font-label">
            <Link href="/" className="hover:text-[#2A1B17] transition-colors">HOME</Link>
            <span className="text-[#8A5508]/40">/</span>
            <Link
              href={
                product.collection === 'necklaces'
                  ? '/collections/necklaces'
                  : product.collection === 'earrings'
                    ? '/collections/earrings'
                    : product.collection === 'bangles'
                      ? '/collections/bangles'
                      : product.collection === 'bridal-accessories'
                        ? '/collections/bridal-accessories'
                        : product.collection === 'brooches'
                          ? '/collections/brooches'
                          : '/collections'
              }
              className="hover:text-[#2A1B17] transition-colors"
            >
              {product.collection === 'necklaces'
                ? 'NECKLACES'
                : product.collection === 'earrings'
                  ? 'EARRINGS'
                  : product.collection === 'bangles'
                    ? 'BANGLES'
                    : product.collection === 'bridal-accessories'
                      ? 'BRIDAL ACCESSORIES'
                      : product.collection === 'brooches'
                        ? 'BROOCHES'
                        : 'COLLECTION'}
            </Link>
            <span className="text-[#8A5508]/40">/</span>
            <span className="text-[#2A1B17] truncate max-w-[280px] sm:max-w-none">{product.name}</span>
          </div>
        </div>

        {/* Product Details Section */}
        <section className="max-w-[1440px] mx-auto px-6 sm:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Gallery Left */}
            <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-5">
              {/* Thumbnail Rail */}
              <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto shrink-0 scrollbar-none py-1">
                {product.images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`relative w-20 aspect-[3/4] rounded-[3px] overflow-hidden border transition-all cursor-pointer ${
                      selectedImage === imgUrl
                        ? 'border-[#5D010A] ring-2 ring-[#C8923A]/60 shadow-sm'
                        : 'border-[#EADFCB] bg-[#F5ECDD] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <Image src={imgUrl} alt={`${product.name} view ${idx + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>

              {/* Main Image Gopuram Arch Vitrine */}
              <div className="flex-1 bg-[#FFFFFF] p-2 sm:p-4 rounded-[6px] border border-[#EADFCB] shadow-sm">
                <GopuramArch
                  src={selectedImage}
                  alt={product.name}
                  aspect="portrait"
                  priority
                  sizes="(max-width: 1024px) 100vw, 650px"
                  className="shadow-lg border border-[#EADFCB]"
                />
              </div>
            </div>

            {/* Product Information Right */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-[0.25em] text-[#8A5508] font-semibold font-label">
                  {plateNo}
                </div>

                <h1 className="font-serif text-[32px] sm:text-[42px] font-bold leading-tight text-[#2A1B17]">
                  {product.name}
                </h1>

                <div className={`flex items-center gap-2 text-xs text-[#8A5508] ${product.reviewCount ? '' : 'hidden'}`}>
                  <span className="tracking-widest">★★★★★</span>
                  <span className="text-[12px] text-[#6B5E55] font-medium">
                    {(product.rating || 4.9).toFixed(1)} ({product.reviewCount} Customer Reviews)
                  </span>
                </div>
              </div>

              {/* Price Row */}
              <div className="flex items-baseline gap-3 border-y border-[#EADFCB] py-4 bg-[#F5ECDD]/30 px-3 rounded-[3px]">
                <span className="font-serif text-[30px] font-medium text-[#2A1B17] tabular-nums">
                  ₹{(product.price + (selectedVariant?.priceDelta || 0)).toLocaleString('en-IN')}
                </span>
                {product.compareAtPrice && (
                  <span className="font-sans text-[16px] text-[#6B5E55]/60 line-through tabular-nums">
                    ₹{product.compareAtPrice.toLocaleString('en-IN')}
                  </span>
                )}
                {discountPercent > 0 && (
                  <span className="font-label text-[11px] uppercase tracking-wider font-semibold text-[#2A1B17] bg-[#F5ECDD] border border-[#C8923A]/40 px-2.5 py-0.5 rounded-[2px]">
                    {discountPercent}% OFF
                  </span>
                )}
                {isSoldOut ? (
                  <span className="ml-auto font-label text-[10px] uppercase tracking-[0.2em] text-[#B3261E] font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#B3261E]" />
                    OUT OF STOCK
                  </span>
                ) : product.totalStock <= (product.lowStockThreshold ?? 3) ? (
                  <span className="ml-auto font-label text-[10px] uppercase tracking-[0.16em] text-[#9A6A05] font-semibold flex items-center gap-1.5 bg-[#FBEFD6] px-2 py-0.5 rounded">
                    <span className="w-2 h-2 rounded-full bg-[#9A6A05] animate-pulse" />
                    ONLY {product.totalStock} REMAINING
                  </span>
                ) : (
                  <span className="ml-auto font-label text-[10px] uppercase tracking-[0.16em] text-emerald-700 font-semibold flex items-center gap-1.5 bg-emerald-50 px-2 py-0.5 rounded">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    IN STOCK ({product.totalStock} UNITS)
                  </span>
                )}
              </div>

              {/* Description (finish & size now live here) */}
              <div className="space-y-1.5 text-[14.5px] text-[#2A1B17] leading-relaxed">
                <p>{product.shortDescription}</p>
                {selectedVariant?.label && (
                  <p className="text-[#6B5E55]">
                    <span className="font-semibold text-[#2A1B17]">Finish &amp; size:</span> {selectedVariant.label}
                  </p>
                )}
              </div>

              {/* Colours available */}
              {product.colours && product.colours.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-[#2A1B17] font-semibold flex items-center justify-between font-label">
                    <span>COLOURS AVAILABLE</span>
                    {selectedColour && <span className="text-[#8A5508] normal-case tracking-normal text-[12px]">{selectedColour}</span>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.colours.map((c) => {
                      const active = c === selectedColour;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setSelectedColour(c)}
                          aria-pressed={active}
                          className={`flex items-center gap-2 h-9 pl-1.5 pr-3.5 rounded-full border text-[12.5px] font-medium transition-all cursor-pointer ${
                            active
                              ? 'border-[#5D010A] bg-[#5D010A] text-[#FBF6EE]'
                              : 'border-[#EADFCB] bg-white text-[#2A1B17] hover:border-[#C8923A]'
                          }`}
                        >
                          <span
                            className="w-6 h-6 rounded-full border border-black/10 shrink-0"
                            style={{ background: colourSwatch(c) }}
                          />
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size option — only when a design comes in more than one size */}
              {product.variants && product.variants.length > 1 && (
                <div className="space-y-2.5 pt-1">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-[#2A1B17] font-semibold font-label">SIZE / OPTION</div>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v: ProductVariant) => {
                      const active = v.id === selectedVariantId;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            setSelectedVariantId(v.id);
                            setVariantError('');
                          }}
                          disabled={v.stock === 0}
                          className={`h-9 px-4 rounded-full border text-[12.5px] font-medium transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            active
                              ? 'border-[#5D010A] bg-[#5D010A] text-[#FBF6EE]'
                              : 'border-[#EADFCB] bg-white text-[#2A1B17] hover:border-[#C8923A]'
                          }`}
                        >
                          {v.sizeLabel || v.label}
                          {v.priceDelta ? ` (+₹${v.priceDelta.toLocaleString('en-IN')})` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Variant Selection Error Prompt */}
              {variantError && (
                <div className="p-3 bg-[#FBE9E7] border border-[#B3261E]/40 rounded-[2px] text-[#B3261E] text-xs flex items-center gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{variantError}</span>
                </div>
              )}

              {/* Quantity Stepper */}
              <div className="flex items-center gap-4 pt-1">
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#2A1B17] font-semibold font-label">
                  QUANTITY:
                </span>
                <div className="flex items-center border border-[#C8923A] rounded-[2px] h-10 bg-[#FFFFFF]">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={isSoldOut}
                    className="w-10 h-full flex items-center justify-center text-[#2A1B17] hover:bg-[#F5ECDD] transition-colors cursor-pointer disabled:opacity-40 font-semibold"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-sans font-semibold text-sm text-[#2A1B17]">{qty}</span>
                  <button
                    onClick={() => setQty((q) => Math.min((selectedVariant?.stock || product.totalStock), q + 1))}
                    disabled={isSoldOut || qty >= (selectedVariant?.stock || product.totalStock)}
                    className="w-10 h-full flex items-center justify-center text-[#2A1B17] hover:bg-[#F5ECDD] transition-colors cursor-pointer disabled:opacity-40 font-semibold"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Desktop Dual Buttons: Add to Cart (Outline) & Buy Now (Solid Maroon) */}
              <div className="space-y-3 pt-3">
                {isSoldOut ? (
                  <button
                    disabled
                    className="w-full h-[52px] bg-[#EADFCB] text-[#6B5E55] font-label text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center rounded-[2px] cursor-not-allowed"
                  >
                    OUT OF STOCK
                  </button>
                ) : (
                  <div className="flex gap-3.5">
                    {/* Add to Cart: Outline Gold */}
                    <button
                      onClick={handleAddToCart}
                      className="flex-1 h-[52px] border border-[#C8923A] text-[#2A1B17] bg-[#FFFFFF] hover:bg-[#F5ECDD] font-label text-xs uppercase tracking-[0.16em] font-semibold flex items-center justify-center gap-2 rounded-[2px] transition-all cursor-pointer shadow-xs"
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span>ADDED TO CART</span>
                        </>
                      ) : (
                        <span>ADD TO CART</span>
                      )}
                    </button>

                    {/* Buy Now: Solid Deep Maroon */}
                    <button
                      onClick={handleBuyNow}
                      className="flex-1 h-[52px] bg-[#5D010A] text-[#FBF6EE] hover:bg-[#3D0006] font-label text-xs uppercase tracking-[0.16em] font-semibold flex items-center justify-center gap-2 rounded-[2px] shadow-md transition-all cursor-pointer"
                    >
                      <Zap className="w-4 h-4 text-[#C8923A] fill-current" />
                      <span>BUY NOW</span>
                    </button>

                    {/* Wishlist Heart */}
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className={`w-[52px] h-[52px] border rounded-[2px] flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                        isWishlisted
                          ? 'bg-[#5D010A] text-[#FBF6EE] border-[#5D010A]'
                          : 'border-[#EADFCB] bg-[#FFFFFF] text-[#2A1B17] hover:border-[#C8923A]'
                      }`}
                      aria-label="Wishlist"
                    >
                      <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                )}

                {/* WhatsApp Order Button */}
                {siteConfig.isWhatsAppEnabled && (
                  <button
                    onClick={handleWhatsAppOrder}
                    className="w-full h-[46px] border border-[#C8923A] bg-[#FBF6EE] text-[#2A1B17] hover:bg-[#F5ECDD] font-label text-xs uppercase tracking-[0.16em] font-semibold flex items-center justify-center gap-2.5 rounded-[2px] transition-all cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-[#8A5508]" />
                    <span>INQUIRE / RESERVE VIA WHATSAPP</span>
                  </button>
                )}
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-3.5 border-t border-[#EADFCB] pt-6 text-xs text-[#2A1B17]">
                <div className="flex items-center gap-2.5 p-2.5 bg-[#F5ECDD]/40 rounded border border-[#EADFCB]">
                  <Award className="w-4 h-4 text-[#8A5508] shrink-0" />
                  <span className="font-medium">Premium Gold-Plated Finish</span>
                </div>
                <div className="flex items-center gap-2.5 p-2.5 bg-[#F5ECDD]/40 rounded border border-[#EADFCB]">
                  <Truck className="w-4 h-4 text-[#8A5508] shrink-0" />
                  <span className="font-medium">Fast Delivery Across India</span>
                </div>
                <div className="flex items-center gap-2.5 p-2.5 bg-[#F5ECDD]/40 rounded border border-[#EADFCB]">
                  <RotateCcw className="w-4 h-4 text-[#8A5508] shrink-0" />
                  <span className="font-medium">7-Day Return Policy</span>
                </div>
                <div className="flex items-center gap-2.5 p-2.5 bg-[#F5ECDD]/40 rounded border border-[#EADFCB]">
                  <ShieldCheck className="w-4 h-4 text-[#8A5508] shrink-0" />
                  <span className="font-medium">Quality Checked</span>
                </div>
              </div>
            </div>
          </div>

          {/* Product Detail Tabs */}
          <div className="mt-16 sm:mt-20 border-t border-[#EADFCB] pt-10 space-y-8">
            <div className="flex items-center justify-center gap-6 sm:gap-10 border-b border-[#EADFCB] pb-4 overflow-x-auto">
              {[
                { id: 'description', label: 'DESCRIPTION & STORY' },
                { id: 'details', label: 'SPECIFICATIONS' },
                { id: 'reviews', label: `REVIEWS (${product.reviewCount || 0})` },
                { id: 'shipping', label: 'SHIPPING & RETURNS' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`font-sans text-[11.5px] uppercase tracking-[0.2em] pb-2 relative transition-colors cursor-pointer font-semibold ${
                    activeTab === tab.id
                      ? 'text-[#2A1B17]'
                      : 'text-[#6B5E55] hover:text-[#2A1B17]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {activeTab === tab.id && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#C8923A]" />
                  )}
                </button>
              ))}
            </div>

            <div className="max-w-[860px] mx-auto text-[15px] text-[#2A1B17] leading-relaxed">
              {activeTab === 'description' && (
                <div className="space-y-4">
                  <h3 className="font-serif text-2xl text-[#2A1B17]">About this piece</h3>
                  <p className="whitespace-pre-line text-[#6B5E55] font-medium">{product.story}</p>
                </div>
              )}

              {activeTab === 'details' && (
                <div className="space-y-4">
                  <h3 className="font-serif text-2xl text-[#2A1B17]">Piece Specifications</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-[#EADFCB] p-6 bg-[#FFFFFF] rounded-[4px]">
                    {product.specs.map((sp, idx) => (
                      <div key={idx} className="flex justify-between border-b border-[#EADFCB] pb-2">
                        <span className="text-xs uppercase tracking-wider text-[#8A5508] font-semibold font-label">
                          {sp.label}
                        </span>
                        <span className="text-sm font-medium text-[#2A1B17]">{sp.value}</span>
                      </div>
                    ))}
                    <div className="flex justify-between border-b border-[#EADFCB] pb-2">
                      <span className="text-xs uppercase tracking-wider text-[#8A5508] font-semibold font-label">
                        Artisan Cluster
                      </span>
                      <span className="text-sm font-medium text-[#2A1B17]">{product.artisanCluster}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-6 text-center">
                  <KolamDivider />
                  <h3 className="font-serif text-2xl text-[#2A1B17]">Patron Endorsements</h3>
                  {!product.reviewCount ? (
                    <p className="text-[15px] text-[#6B5E55]">No reviews yet for this piece.</p>
                  ) : (
                  <div className="bg-[#FFFFFF] p-6 border border-[#EADFCB] rounded max-w-xl mx-auto space-y-2">
                    <div className="text-xs text-[#8A5508] tracking-widest">★★★★★</div>
                    <p className="italic text-[#2A1B17]">
                      “Beautiful finish and the stones sparkle just like the photos.”
                    </p>
                    <div className="text-xs text-[#6B5E55] font-semibold uppercase tracking-wider font-label">
                      Verified Patron Purchase — Chennai Atelier
                    </div>
                  </div>
                  )}
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-4">
                  <h3 className="font-serif text-2xl text-[#2A1B17]">Transit & Guarantee</h3>
                  <p className="text-[#6B5E55] font-medium">
                    Orders are packed carefully and shipped by courier across India, usually arriving in 3–7 business days in an Adi Parva gift box. Unused pieces in their original packaging can be returned within 7 days of delivery.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div className="mt-20 border-t border-[#EADFCB] pt-14 space-y-8">
              <div className="text-center space-y-2">
                <div className="text-[11px] uppercase tracking-[0.26em] text-[#8A5508] font-semibold font-label">
                  COMPLEMENTARY TREASURES
                </div>
                <h2 className="font-serif text-[32px] sm:text-[38px] font-bold text-[#2A1B17]">
                  From the Same Collection
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {related.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Mobile Sticky Bottom Bar (Dual Buttons) */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 bg-[#FBF6EE]/98 backdrop-blur-md border-t border-[#EADFCB] p-3 z-40 flex items-center gap-2.5 shadow-xl">
          {isSoldOut ? (
            <button
              disabled
              className="w-full h-11 bg-[#EADFCB] text-[#6B5E55] text-[10px] uppercase tracking-[0.2em] font-semibold flex items-center justify-center rounded-[2px] cursor-not-allowed font-label"
            >
              OUT OF STOCK
            </button>
          ) : (
            <>
              <button
                onClick={handleAddToCart}
                className="flex-1 h-11 border border-[#C8923A] bg-[#FFFFFF] text-[#2A1B17] text-[10px] uppercase tracking-[0.14em] font-semibold flex items-center justify-center gap-1.5 rounded-[2px] font-label"
              >
                {isAdded ? 'ADDED' : 'ADD TO CART'}
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 h-11 bg-[#5D010A] text-[#FBF6EE] text-[10px] uppercase tracking-[0.14em] font-semibold flex items-center justify-center gap-1.5 rounded-[2px] shadow-md font-label"
              >
                <Zap className="w-3.5 h-3.5 text-[#C8923A] fill-current" />
                <span>BUY NOW</span>
              </button>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
