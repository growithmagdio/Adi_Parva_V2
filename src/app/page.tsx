'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  Sparkles,
  Headphones,
  Award,
  Quote,
  Gift,
  MessageCircle,
} from 'lucide-react';
import { Header } from '@/components/storefront/header';
import { Footer } from '@/components/storefront/footer';
import { ProductCard } from '@/components/storefront/product-card';
import { TempleHero } from '@/components/storefront/temple-hero';
import { getInitialSeedData, getStoreData } from '@/lib/data/store';
import { ensureLiveCatalog } from '@/lib/data/live-catalog';
import { getSiteConfig } from '@/lib/config/site-config';
import { Product } from '@/lib/data/types';

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const slides: {
  img: string;
  eyebrow: string;
  title: string;
  copy: string;
  href: string;
  cta: string;
  pos: string;
  portrait?: boolean;
}[] = [
  {
    img: '/images/hero/hero-temple-bride.jpg',
    eyebrow: 'For sacred celebrations',
    title: 'The Bridal Edit',
    copy: 'Grand haarams, temple chokers and vaddanams, made to be passed down.',
    href: '/collections/bridal-sets',
    cta: 'Shop Bridal',
    pos: 'object-[70%_center]',
  },
  {
    img: '/images/redesign/slide-lakshmi.jpg',
    eyebrow: 'New in temple gold',
    title: 'The Lakshmi Haaram',
    copy: 'Hand‑chased antique gold with ruby kemp and pearl drops.',
    href: '/collections/necklaces',
    cta: 'Shop Necklaces',
    pos: 'object-right',
  },
  {
    img: '/images/hero/hero-kasu-haaram.jpg',
    eyebrow: 'Coins of prosperity',
    title: 'Kasu Haarams',
    copy: 'Lakshmi coin necklaces, struck and strung the old way.',
    href: '/collections/necklaces',
    cta: 'Explore',
    pos: 'object-center',
  },
  {
    img: '/images/redesign/look-green-silk.jpg',
    eyebrow: 'Festive season',
    title: 'Silk & Gold',
    copy: 'Maang tikkas, chokers and kadas to complete every silk.',
    href: '/collections/bridal-accessories',
    cta: 'Shop Accessories',
    pos: 'object-[30%_center]',
  },
  {
    img: '/images/redesign/slide-kundan.jpg',
    eyebrow: 'Jaipur‑born craft',
    title: 'Kundan Classics',
    copy: 'Kundan-style stones set in gold-plated mounts, finished by hand.',
    href: '/collections',
    cta: 'Discover',
    pos: 'object-right',
  },
  {
    img: '/images/redesign/slide-kemp-choker.jpg',
    eyebrow: 'Temple antique',
    title: 'Kemp Heritage',
    copy: 'Elephant‑motif antique gold, ruby kemp and an emerald heart.',
    href: '/collections/necklaces',
    cta: 'Shop Necklaces',
    pos: 'object-center',
    portrait: true,
  },
  {
    img: '/images/redesign/slide-festive-mirror.jpg',
    eyebrow: 'For every celebration',
    title: 'Festive Adornment',
    copy: 'Maang tikkas, layered haarams and bangles in temple gold.',
    href: '/collections/bridal-accessories',
    cta: 'Shop Accessories',
    pos: 'object-[50%_30%]',
    portrait: true,
  },
  {
    img: '/images/redesign/slide-everyday-gold.jpg',
    eyebrow: 'Light heirlooms',
    title: 'Everyday Gold',
    copy: 'Antique necklaces and jhumkas made to be worn, not locked away.',
    href: '/collections',
    cta: 'Explore',
    pos: 'object-[50%_35%]',
    portrait: true,
  },
];

const categories = [
  { name: 'Necklaces', img: '/images/categories/necklaces-hd.jpg', href: '/collections/necklaces' },
  { name: 'Earrings', img: '/images/categories/earrings-hd.jpg', href: '/collections/earrings' },
  { name: 'Bangles', img: '/images/categories/bangles-hd.jpg', href: '/collections/bangles' },
  { name: 'Bridal Sets', img: '/images/categories/bridal-hd.jpg', href: '/collections/bridal-sets' },
  { name: 'Accessories', img: '/images/categories/accessories-hd.jpg', href: '/collections/bridal-accessories' },
  { name: 'Brooches', img: '/images/brooches/crystal-swan.jpg', href: '/collections/brooches' },
];

const worlds = [
  { name: 'Wedding', note: 'For the muhurtham', img: '/images/redesign/look-maroon-layered.jpg', href: '/collections/bridal-sets' },
  { name: 'Festive', note: 'Pongal to Deepavali', img: '/images/redesign/look-festive-laugh.jpg', href: '/collections' },
  { name: 'Temple Gold', note: 'Lakshmi & kemp', img: '/images/redesign/look-maroon-haaram.jpg', href: '/collections/necklaces' },
  { name: 'Pearl Grace', note: 'Light, everyday heirlooms', img: '/images/redesign/look-pearl-choker.jpg', href: '/collections' },
];

const craftPanels = [
  { title: 'Nakashi', sub: 'Hand‑chased relief', img: '/images/redesign/panel-nakashi.jpg', step: '01' },
  { title: 'Kemp', sub: 'Ruby‑red stones set by hand', img: '/images/hero/hero-temple-necklace.jpg', step: '02' },
  { title: 'Kundan', sub: 'Stone setting', img: '/images/hero/hero-kundan-set.jpg', step: '03' },
  { title: 'Kasu', sub: 'Coins of Lakshmi', img: '/images/redesign/panel-kasu.jpg', step: '04' },
  { title: 'Quality Check', sub: 'Every piece inspected', img: '/images/redesign/panel-hallmark.jpg', step: '05' },
];

const tabs = [
  { id: 'all', label: 'All Pieces' },
  { id: 'masterpiece', label: 'Masterpieces' },
  { id: 'new', label: 'New Arrivals' },
  { id: 'temple', label: 'Temple Gold' },
] as const;

const assurance = [
  { icon: Sparkles, title: 'Thoughtfully Crafted', desc: 'Hereditary artisans shape each piece by hand using traditional repoussé nakashi.' },
  { icon: Award, title: 'Quality You Can Trust', desc: 'Premium gold-plated finish and carefully set stones, every piece checked before it ships.' },
  { icon: ShieldCheck, title: 'Secure Payments', desc: 'Encrypted checkout with UPI, cards, net banking and cash on delivery.' },
  { icon: Headphones, title: 'Dedicated Support', desc: 'A personal WhatsApp concierge and styling help for your special day.' },
  { icon: Truck, title: 'Reliable Shipping', desc: 'Insured, tamper‑evident delivery to your door across India.' },
];

const testimonials = [
  {
    quote: 'The Maharani Temple Necklace feels like wearing a family heirloom. The weight, the rubies and the antique finish are beautiful.',
    name: 'Priya Sharma',
    city: 'Chennai',
  },
  {
    quote: 'Every Kundan stone sits perfectly. My daughter’s bridal set was the highlight of our wedding.',
    name: 'Dr. Meera Nair',
    city: 'Coimbatore',
  },
  {
    quote: 'I ordered the Royal Peacock Jhumkas for Navaratri. They arrived beautifully packed and the pearls move gracefully with every turn.',
    name: 'Ananya Sundaram',
    city: 'Madurai',
  },
];

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

const btnPrimary =
  'h-12 px-7 inline-flex items-center justify-center gap-2.5 bg-[#5D010A] text-[#FBF6EE] font-label text-[11.5px] font-semibold uppercase tracking-[0.18em] hover:bg-[#3D0006] transition-colors';
const btnOutline =
  'h-12 px-7 inline-flex items-center justify-center gap-2.5 border border-[#A96B0B] text-[#5D010A] font-label text-[11.5px] font-semibold uppercase tracking-[0.18em] hover:bg-[#5D010A] hover:text-[#FBF6EE] hover:border-[#5D010A] transition-colors';

function Heading({ eyebrow, title, sub, id, light = false }: { eyebrow?: string; title: React.ReactNode; sub?: string; id?: string; light?: boolean }) {
  return (
    <div className="text-center max-w-[720px] mx-auto">
      {eyebrow && (
        <p className={`inline-flex items-center gap-3 font-label text-[11px] font-semibold uppercase tracking-[0.24em] ${light ? 'text-[#D9A85A]' : 'text-[#8A5508]'}`}>
          <span className="w-6 h-px bg-current opacity-60" aria-hidden="true" />
          {eyebrow}
          <span className="w-6 h-px bg-current opacity-60" aria-hidden="true" />
        </p>
      )}
      <h2 id={id} className={`mt-3 font-serif text-[32px] sm:text-[42px] lg:text-[48px] leading-[1.1] font-semibold ${light ? '!text-[#FBF6EE]' : '!text-[#5D010A]'}`}>
        {title}
      </h2>
      {sub && <p className={`mt-3 text-[15.5px] sm:text-[17px] ${light ? 'text-[#FBF6EE]/75' : 'text-[#6B5E55]'}`}>{sub}</p>}
    </div>
  );
}

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const },
};

/** Peeking banner carousel with dots (centre slide large, neighbours visible at the edges). */
function BannerCarousel() {
  const [i, setI] = React.useState(0);
  const [tick, setTick] = React.useState(0);
  const n = slides.length;
  React.useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % n), 3000);
    return () => clearInterval(t);
  }, [n, tick]);
  const go = (d: number) => {
    setI((v) => (v + d + n) % n);
    setTick((t) => t + 1);
  };

  return (
    <section aria-roledescription="carousel" aria-label="Featured collections" className="pt-8 sm:pt-12 pb-4 overflow-hidden">
      <div className="relative">
        <div
          className="flex transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ transform: `translateX(calc(${-i} * (var(--slide-w) + var(--slide-gap)) + (100vw - var(--slide-w)) / 2))` }}
        >
          {slides.map((s, k) => (
            <div
              key={s.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${k + 1} of ${n}: ${s.title}`}
              aria-hidden={k !== i}
              className={`relative shrink-0 w-[var(--slide-w)] mr-[var(--slide-gap)] aspect-[16/10] sm:aspect-[21/8] overflow-hidden rounded-[4px] transition-[opacity,filter] duration-700 ${k === i ? 'opacity-100' : 'opacity-60 saturate-[0.7]'}`}
            >
              {s.portrait ? (
                <>
                  <div className="absolute inset-0 bg-[linear-gradient(120deg,#3D0006_0%,#5D010A_55%,#7A1A20_100%)]" aria-hidden="true" />
                  <div aria-hidden="true" className="absolute inset-0 opacity-[0.07] bg-[url('/images/redesign/logo-emblem-only.png')] bg-[length:140px] bg-repeat [filter:brightness(5)_sepia(1)]" />
                  <div className="absolute right-[4%] sm:right-[7%] top-[10%] bottom-[10%] aspect-[3/4] max-w-[36%] sm:max-w-[46%] rounded-t-[999px] rounded-b-[6px] overflow-hidden border border-[#D9A85A]/60 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)]">
                    <Image src={s.img} alt="" fill loading="eager" sizes="(max-width: 640px) 45vw, 420px" className={`object-cover ${s.pos}`} />
                  </div>
                </>
              ) : (
                <>
                  <Image src={s.img} alt="" fill sizes="(max-width: 640px) 92vw, 1180px" className={`object-cover ${s.pos}`} priority={k === 0} loading={k === 0 ? undefined : 'eager'} />
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(26,5,3,0.82)_0%,rgba(26,5,3,0.45)_42%,rgba(26,5,3,0)_70%)]" aria-hidden="true" />
                </>
              )}
              <div className="absolute inset-0 flex items-center">
                <div className={`px-6 sm:px-14 max-w-[480px] ${s.portrait ? 'max-sm:max-w-[62%] max-sm:pr-2' : ''}`}>
                  <p className="font-label text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D9A85A]">{s.eyebrow}</p>
                  <h3 className="mt-2 sm:mt-3 font-serif text-[24px] min-[400px]:text-[28px] sm:text-[46px] leading-[1.05] font-semibold !text-[#FBF6EE]">{s.title}</h3>
                  <p className="hidden sm:block mt-3 text-[15.5px] text-[#FBF6EE]/85">{s.copy}</p>
                  <Link
                    href={s.href}
                    tabIndex={k === i ? 0 : -1}
                    className="mt-4 sm:mt-6 h-10 sm:h-11 px-5 sm:px-6 inline-flex items-center gap-2 bg-[#FBF6EE] text-[#5D010A] font-label text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#D9A85A] transition-colors"
                  >
                    {s.cta} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
              <div aria-hidden="true" className="absolute inset-2.5 border border-[#D9A85A]/30 pointer-events-none rounded-[2px]" />
            </div>
          ))}
        </div>
        <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="hidden sm:flex absolute left-3 sm:left-[calc((100vw-var(--slide-w))/2-22px)] top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FBF6EE] text-[#5D010A] shadow-[0_6px_20px_-8px_rgba(61,0,6,0.5)] items-center justify-center hover:bg-[#5D010A] hover:text-[#FBF6EE] transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next slide" className="hidden sm:flex absolute right-3 sm:right-[calc((100vw-var(--slide-w))/2-22px)] top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FBF6EE] text-[#5D010A] shadow-[0_6px_20px_-8px_rgba(61,0,6,0.5)] items-center justify-center hover:bg-[#5D010A] hover:text-[#FBF6EE] transition-colors">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
      <div className="mt-5 flex justify-center gap-2" role="tablist" aria-label="Choose slide">
        {slides.map((s, k) => (
          <button
            key={s.title}
            type="button"
            role="tab"
            aria-selected={k === i}
            aria-label={s.title}
            onClick={() => {
              setI(k);
              setTick((t) => t + 1);
            }}
            className="h-6 flex items-center"
          >
            <span className={`block h-[6px] rounded-full transition-all duration-500 ${k === i ? 'w-7 bg-[#5D010A]' : 'w-[6px] bg-[#A96B0B]/45'}`} />
          </button>
        ))}
      </div>
    </section>
  );
}

/** Tall expanding panels — hover/tap to open one. */
function CraftPanels() {
  const [open, setOpen] = React.useState(1);
  return (
    <div className="mt-12 flex flex-col md:flex-row gap-2.5 md:h-[520px]">
      {craftPanels.map((p, k) => {
        const isOpen = open === k;
        return (
          <button
            key={p.title}
            type="button"
            onMouseEnter={() => setOpen(k)}
            onFocus={() => setOpen(k)}
            onClick={() => setOpen(k)}
            aria-expanded={isOpen}
            className={`group relative overflow-hidden rounded-[4px] text-left transition-[flex-grow,height] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isOpen ? 'md:flex-[3.2] h-[300px] md:h-auto' : 'md:flex-[1] h-[110px] md:h-auto'
            }`}
          >
            <Image src={p.img} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className={`object-cover transition-transform duration-[1200ms] ${isOpen ? 'scale-100' : 'scale-110'}`} />
            <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(0deg,rgba(26,5,3,0.9)_0%,rgba(26,5,3,0.25)_55%,rgba(26,5,3,0.05)_100%)]" />
            <span className="absolute left-5 right-5 bottom-5">
              <span className="block font-display text-[12px] tracking-[0.2em] text-[#D9A85A]">{p.step}</span>
              <span className={`block mt-1 font-serif leading-none font-semibold text-[#FBF6EE] whitespace-nowrap transition-[font-size] duration-500 ${isOpen ? 'text-[30px] md:text-[44px]' : 'text-[26px] md:text-[22px] xl:text-[28px] md:[writing-mode:vertical-rl] md:rotate-180'}`}>{p.title}</span>
              <span className={`block mt-2 text-[14px] text-[#FBF6EE]/80 transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0 md:opacity-0'}`}>{p.sub}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function TempleFilm() {
  return (
    <section aria-labelledby="film-title" className="py-16 sm:py-20 bg-[#1A0503] relative overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.07] bg-[url('/images/redesign/logo-emblem-only.png')] bg-[length:220px] bg-repeat" />
      <div className="relative max-w-[1360px] mx-auto px-5 sm:px-10 grid lg:grid-cols-12 gap-10 items-center">
        <motion.div {...reveal} className="lg:col-span-4 text-center lg:text-left">
          <p className="font-label text-[11px] font-semibold uppercase tracking-[0.24em] text-[#D9A85A]">A film from the temple</p>
          <h2 id="film-title" className="mt-3 font-serif text-[34px] sm:text-[46px] leading-[1.08] font-semibold !text-[#FBF6EE]">
            Light, stone <em className="italic text-[#D9A85A]">&amp; gold</em>
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-[#FBF6EE]/75 max-w-[40ch] mx-auto lg:mx-0">
            Filmed among granite pillars and lamp‑light, our jewellery is made for the places it was first worn — temples, weddings and festivals.
          </p>
          <Link href="/heritage" className="mt-7 h-12 px-7 inline-flex items-center gap-2.5 border border-[#D9A85A]/70 text-[#FBF6EE] font-label text-[11.5px] font-semibold uppercase tracking-[0.18em] hover:bg-[#D9A85A] hover:text-[#3D0006] transition-colors">
            Our Heritage <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
        <motion.div {...reveal} className="lg:col-span-8 relative">
          <div className="relative aspect-video overflow-hidden rounded-[4px] border border-[#D9A85A]/30">
            <video
              src="/images/redesign/temple-film.mp4"
              poster="/images/redesign/film-poster.jpg"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              className="absolute inset-0 w-full h-full object-cover"
              aria-label="Short film of temple jewellery being worn: jhumka earrings and gold bangles"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function HomePage() {
  const site = getSiteConfig();
  const [products, setProducts] = React.useState<Product[]>(() =>
    getInitialSeedData().products.filter((p) => p.status === 'live'),
  );
  const [activeTab, setActiveTab] = React.useState<(typeof tabs)[number]['id']>('all');
  const [newsletterEmail, setNewsletterEmail] = React.useState('');
  const [newsletterError, setNewsletterError] = React.useState('');
  const [newsletterSubmitted, setNewsletterSubmitted] = React.useState(false);

  React.useEffect(() => {
    ensureLiveCatalog().then(() => {
      setProducts(getStoreData().products.filter((p) => p.status === 'live'));
    });
  }, []);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    setNewsletterSubmitted(true);
  };

  const filteredProducts = React.useMemo(() => {
    if (activeTab === 'masterpiece') return products.filter((p) => p.collectionTag === 'Masterpiece').slice(0, 8);
    if (activeTab === 'new') return products.filter((p) => p.collectionTag === 'New arrival').slice(0, 8);
    if (activeTab === 'temple')
      return products.filter((p) => p.categoryId === 'cat-temple' || p.categoryId === 'temple-jewellery').slice(0, 8);
    return products.slice(0, 8);
  }, [products, activeTab]);

  const whatsapp = site.isWhatsAppEnabled
    ? `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent('Hello Adi Parva, I would like help choosing a piece.')}`
    : '/contact';

  return (
    <div className="min-h-screen bg-[#FBF6EE] text-[#6B5E55] flex flex-col [--slide-gap:14px] [--slide-w:92vw] sm:[--slide-w:min(1180px,84vw)]">
      <Header />

      <main className="flex-1">
        {/* 1. SCROLL HERO — temple, necklace, earrings, bangles */}
        <TempleHero />

        {/* 2. BANNER CAROUSEL */}
        <BannerCarousel />

        {/* 3. SHOP BY CATEGORY */}
        <section aria-labelledby="cat-title" className="py-14 sm:py-20">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-10">
            <Heading id="cat-title" eyebrow="Shop by category" title={<>Find Your Perfect <em className="italic text-[#A96B0B]">Match</em></>} sub="Six ways to begin your heirloom." />
            <div className="mt-10 sm:mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-5">
              {categories.map((c, k) => (
                <motion.div key={c.name} {...reveal} transition={{ ...reveal.transition, delay: k * 0.06 }}>
                  <Link href={c.href} className="group block">
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[4px] border border-[#EADFCB] bg-[#F5ECDD]">
                      <Image src={c.img} alt="" fill sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 210px" className="object-cover transition-transform duration-700 group-hover:scale-[1.08]" />
                      <span aria-hidden="true" className="absolute inset-1.5 rounded-t-[999px] rounded-b-[2px] border border-[#FBF6EE]/50" />
                    </span>
                    <span className="mt-3 flex items-center justify-center gap-1.5 font-serif text-[17px] sm:text-[19px] font-semibold text-[#2A1B17] group-hover:text-[#5D010A] transition-colors">
                      {c.name}
                      <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#A96B0B]" />
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. ADI PARVA WORLD — occasion tiles */}
        <section aria-labelledby="world-title" className="py-14 sm:py-20 bg-[#F5ECDD]/70 border-y border-[#EADFCB]">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-10">
            <Heading id="world-title" eyebrow="Adi Parva world" title={<>A Companion for Every <em className="italic text-[#A96B0B]">Occasion</em></>} />
            <div className="mt-10 sm:mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {worlds.map((w, k) => (
                <motion.div key={w.name} {...reveal} transition={{ ...reveal.transition, delay: k * 0.08 }}>
                  <Link href={w.href} className="group relative block aspect-[3/4] overflow-hidden rounded-[4px]">
                    <Image src={w.img} alt="" fill sizes="(max-width: 1024px) 46vw, 320px" className="object-cover transition-transform duration-[1200ms] group-hover:scale-[1.06]" />
                    <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(0deg,rgba(93,1,10,0.92)_0%,rgba(93,1,10,0.35)_38%,rgba(93,1,10,0)_60%)]" />
                    <span className="absolute inset-x-0 bottom-0 p-4 sm:p-6 text-center">
                      <span className="block font-serif text-[22px] sm:text-[30px] font-semibold text-[#FBF6EE]">{w.name}</span>
                      <span className="block mt-1 font-label text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.2em] text-[#D9A85A]">{w.note}</span>
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. CURATED FOR YOU */}
        <section aria-labelledby="curated-title" className="py-14 sm:py-20">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-10">
            <Heading id="curated-title" eyebrow="Handpicked pieces" title={<>Curated For <em className="italic text-[#A96B0B]">You</em></>} sub="Timeless pieces for every celebration." />
            <div role="tablist" aria-label="Filter pieces" className="mt-8 flex flex-wrap justify-center gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-10 px-5 rounded-full font-label text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                    activeTab === tab.id ? 'bg-[#5D010A] text-[#FBF6EE]' : 'bg-white text-[#2A1B17] border border-[#EADFCB] hover:border-[#A96B0B]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="mt-10 grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 lg:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <div className="mt-12 text-center">
              <Link href="/collections" className={btnOutline}>
                View All Pieces <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 6. FILM */}
        <TempleFilm />

        {/* 7. THE CRAFT — expanding panels */}
        <section aria-labelledby="craft-title" className="py-14 sm:py-20">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-10">
            <Heading id="craft-title" eyebrow="The making" title={<>Crafted from <em className="italic text-[#A96B0B]">Culture</em></>} sub="Five crafts, kept alive by hereditary artisan families." />
            <CraftPanels />
          </div>
        </section>

        {/* 8. FOR QUEENS — arch portrait + circle categories */}
        <section aria-labelledby="queens-title" className="py-14 sm:py-20 bg-[#F5ECDD]/70 border-y border-[#EADFCB] overflow-hidden">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-10 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <motion.div {...reveal} className="lg:col-span-5 flex justify-center">
              <div className="relative w-[min(82vw,400px)]">
                <div aria-hidden="true" className="absolute -inset-3 rounded-t-[999px] rounded-b-[10px] border border-[#A96B0B]/50" />
                <div className="relative aspect-[4/5] rounded-t-[999px] rounded-b-[6px] overflow-hidden">
                  <Image src="/images/redesign/look-jasmine-profile.jpg" alt="Woman with jasmine in her hair wearing an antique gold necklace and jhumkas" fill sizes="400px" className="object-cover" />
                </div>
              </div>
            </motion.div>
            <motion.div {...reveal} className="lg:col-span-7 text-center lg:text-left">
              <p className="font-label text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A5508]">Our story</p>
              <h2 id="queens-title" className="mt-3 font-serif text-[32px] sm:text-[44px] leading-[1.1] font-semibold !text-[#5D010A]">
                Designed for <em className="italic text-[#A96B0B]">Queens</em>
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed max-w-[56ch] mx-auto lg:mx-0">
                Named after the first book of the Mahabharata, Adi Parva is born from the temple towns of South India. We work directly with hereditary artisan families who have kept hand‑repoussé nakashi alive for centuries — and finish every ornament by hand for the warm glow of treasured family jewellery.
              </p>
              <ul className="mt-8 grid grid-cols-3 gap-4 sm:gap-6 max-w-[520px] mx-auto lg:mx-0">
                {[
                  { name: 'Necklaces', img: '/images/redesign/look-lakshmi-closeup.jpg', href: '/collections/necklaces' },
                  { name: 'Jhumkas', img: '/images/redesign/circle-jhumkas.jpg', href: '/collections/earrings' },
                  { name: 'Bangles', img: '/images/redesign/circle-bangles.jpg', href: '/collections/bangles' },
                ].map((c) => (
                  <li key={c.name}>
                    <Link href={c.href} className="group block text-center">
                      <span className="relative block aspect-square rounded-full overflow-hidden border border-[#A96B0B]/60 p-1 bg-[#FBF6EE]">
                        <span className="relative block w-full h-full rounded-full overflow-hidden">
                          <Image src={c.img} alt="" fill sizes="160px" className={`object-cover transition-transform duration-700 group-hover:scale-110 object-center`} />
                        </span>
                      </span>
                      <span className="mt-2.5 block font-serif text-[16px] sm:text-[18px] font-semibold text-[#2A1B17] group-hover:text-[#5D010A]">{c.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap justify-center lg:justify-start gap-3">
                <Link href="/collections" className={btnPrimary}>
                  Explore Collection <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/heritage" className={btnOutline}>
                  Our Heritage
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 9. ASSURANCE */}
        <section aria-labelledby="assurance-title" className="py-14 sm:py-20">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-10 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-4 text-center lg:text-left">
              <h2 id="assurance-title" className="font-serif text-[36px] sm:text-[48px] leading-[1.05] font-semibold !text-[#2A1B17]">
                Adi Parva <span className="text-[#5D010A]">Assurance</span>
              </h2>
              <p className="mt-3 text-[16px]">Crafted by artisans, cherished by you.</p>
            </div>
            <ul className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
              {assurance.map(({ icon: Icon, title, desc }, k) => (
                <motion.li key={title} {...reveal} transition={{ ...reveal.transition, delay: k * 0.06 }} className="text-center">
                  <span className="mx-auto w-16 h-16 rotate-45 border border-[#A96B0B]/70 flex items-center justify-center bg-white">
                    <Icon className="-rotate-45 w-6 h-6 text-[#5D010A] stroke-[1.4]" />
                  </span>
                  <h3 className="mt-5 font-serif text-[16.5px] font-semibold !text-[#2A1B17]">{title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed">{desc}</p>
                </motion.li>
              ))}
            </ul>
          </div>
        </section>

        {/* 10. TESTIMONIALS */}
        <section aria-labelledby="reviews-title" className="py-14 sm:py-20 bg-[#5D010A] relative overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 opacity-[0.06] bg-[url('/images/redesign/logo-emblem-only.png')] bg-[length:180px] bg-repeat [filter:brightness(4)_sepia(1)]" />
          <div className="relative max-w-[1360px] mx-auto px-5 sm:px-10">
            <Heading id="reviews-title" eyebrow="Words of patronage" title={<>Cherished by <em className="italic text-[#D9A85A]">Families</em></>} light />
            <ul className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonials.map((t, k) => (
                <motion.li key={t.name} {...reveal} transition={{ ...reveal.transition, delay: k * 0.08 }} className="bg-[#FBF6EE] rounded-[4px] p-7 sm:p-8 flex flex-col">
                  <Quote className="w-7 h-7 text-[#A96B0B]" aria-hidden="true" />
                  <blockquote className="mt-4 flex-1 font-serif italic text-[17px] leading-relaxed text-[#2A1B17]">“{t.quote}”</blockquote>
                  <div className="mt-6 pt-5 border-t border-[#EADFCB]">
                    <p className="text-[#A96B0B] tracking-[0.2em] text-[13px]" aria-label="5 out of 5 stars">★★★★★</p>
                    <p className="mt-1 font-label text-[12px] font-semibold uppercase tracking-[0.14em] text-[#2A1B17]">{t.name}</p>
                    <p className="text-[13.5px]">{t.city}</p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>
        </section>

        {/* 11. GIFT + CONCIERGE + REGISTER */}
        <section aria-label="Gifting and concierge" className="py-14 sm:py-20">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-10 grid md:grid-cols-2 gap-5">
            <motion.div {...reveal} className="relative overflow-hidden rounded-[4px] bg-[#F5ECDD] border border-[#EADFCB] p-8 sm:p-10 flex gap-6 items-center">
              <span aria-hidden="true" className="absolute left-0 top-0 bottom-0 w-2 bg-[#5D010A]" />
              <div className="flex-1">
                <p className="font-label text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A5508] flex items-center gap-2">
                  <Gift className="w-4 h-4" /> Gifting
                </p>
                <h3 className="mt-3 font-serif text-[30px] sm:text-[38px] leading-[1.05] font-semibold !text-[#5D010A]">#HeirloomOfChoice</h3>
                <p className="mt-3 text-[15px]">Gift a piece that will be worn for generations, wrapped in silk and sent with a handwritten note.</p>
                <Link href="/collections" className={`${btnOutline} mt-6`}>
                  Explore Gifts <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <span className="hidden sm:block relative w-36 h-36 shrink-0 rounded-full overflow-hidden border border-[#A96B0B]/60">
                <Image src="/images/redesign/look-diya.jpg" alt="" fill sizes="144px" className="object-cover" />
              </span>
            </motion.div>

            <motion.div {...reveal} className="relative overflow-hidden rounded-[4px] bg-white border border-[#EADFCB] p-8 sm:p-10">
              <p className="font-label text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A5508] flex items-center gap-2">
                <MessageCircle className="w-4 h-4" /> Personal concierge
              </p>
              <h3 className="mt-3 font-serif text-[30px] sm:text-[38px] leading-[1.05] font-semibold !text-[#2A1B17]">
                Styling help for your <em className="italic text-[#5D010A]">special day</em>
              </h3>
              <p className="mt-3 text-[15px]">Share your saree and occasion on WhatsApp and our stylists will suggest pieces that belong together.</p>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} mt-6`}>
                Chat on WhatsApp <ArrowRight className="w-4 h-4" />
              </a>
            </motion.div>

            <motion.div {...reveal} className="md:col-span-2 rounded-[4px] bg-[#3D0006] p-8 sm:p-12 grid lg:grid-cols-2 gap-6 items-center relative overflow-hidden">
              <div aria-hidden="true" className="absolute -right-16 -top-16 w-72 h-72 opacity-15 bg-[url('/images/redesign/logo-emblem-only.png')] bg-contain bg-no-repeat [filter:brightness(5)_sepia(1)]" />
              <div className="relative">
                <p className="font-label text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D9A85A]">Private previews</p>
                <h3 className="mt-2 font-serif text-[30px] sm:text-[40px] font-semibold !text-[#FBF6EE]">Join the Royal Register</h3>
                <p className="mt-2 text-[15px] text-[#FBF6EE]/75">New collections, bridal previews and seasonal offers — first.</p>
              </div>
              <div className="relative">
                {newsletterSubmitted ? (
                  <p role="status" className="font-label text-[12px] uppercase tracking-[0.18em] text-[#D9A85A]">
                    Thank you. You are on the Royal Register.
                  </p>
                ) : (
                  <form onSubmit={handleNewsletter} noValidate className="flex flex-col sm:flex-row gap-3">
                    <label htmlFor="newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="newsletter-email"
                      type="email"
                      autoComplete="email"
                      placeholder="Your email address"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      aria-invalid={!!newsletterError}
                      aria-describedby={newsletterError ? 'newsletter-error' : undefined}
                      className="flex-1 h-12 px-4 bg-[#FBF6EE] rounded-[2px] text-[15px] text-[#2A1B17] placeholder:text-[#6B5E55]/80 outline-none focus:ring-2 focus:ring-[#D9A85A]"
                    />
                    <button type="submit" className="h-12 px-7 bg-[#A96B0B] text-[#FBF6EE] font-label text-[11.5px] font-semibold uppercase tracking-[0.18em] hover:bg-[#D9A85A] hover:text-[#3D0006] transition-colors">
                      Subscribe
                    </button>
                  </form>
                )}
                {newsletterError && (
                  <p id="newsletter-error" className="mt-3 text-[13.5px] text-[#FFB4A8]">
                    {newsletterError}
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
