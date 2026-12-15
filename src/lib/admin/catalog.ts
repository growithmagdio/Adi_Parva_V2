import type { Product } from '@/lib/data/types';

/**
 * The shop's sections and the styles inside each one. These drive the
 * admin product form and match the filters on the storefront collection pages.
 */
export type SectionSlug = 'necklaces' | 'earrings' | 'bangles' | 'bridal-accessories' | 'brooches';

export interface SectionConfig {
  slug: SectionSlug;
  label: string;
  /** Product field the storefront filters on for this section. */
  styleField: 'necklaceCategory' | 'earringCategory' | 'bangleCategory' | 'bridalAccessoryCategory' | 'broochCategory';
  styles: string[];
  sizeHint: string;
}

export const SECTIONS: SectionConfig[] = [
  {
    slug: 'necklaces',
    label: 'Necklaces',
    styleField: 'necklaceCategory',
    styles: ['Temple Jewellery', 'Kundan', 'Polki', 'Jadau', 'Meenakari', 'Antique Gold', 'Bridal Necklaces'],
    sizeHint: 'e.g. 18 inch, Choker, Adjustable',
  },
  {
    slug: 'earrings',
    label: 'Earrings',
    styleField: 'earringCategory',
    styles: ['Temple Jewellery', 'Kundan', 'Polki', 'Jadau', 'Meenakari', 'Antique Gold', 'Bridal Earrings', 'Pearl Earrings', 'Ear Cuffs'],
    sizeHint: 'e.g. 2 inch drop, Screw back',
  },
  {
    slug: 'bangles',
    label: 'Bangles',
    styleField: 'bangleCategory',
    styles: ['Temple Jewellery', 'Kundan', 'Polki', 'Jadau', 'Meenakari', 'Antique Gold', 'Bridal Bangles', 'Pearl Bangles', 'Kadas'],
    sizeHint: 'e.g. 2.4, 2.6, 2.8, Openable',
  },
  {
    slug: 'bridal-accessories',
    label: 'Bridal & Accessories',
    styleField: 'bridalAccessoryCategory',
    styles: ['Maang Tikka', 'Nethi Chutti', 'Matha Patti', 'Passa', 'Jhumar', 'Nath', 'Mookuthi', 'Hair Accessories', 'Armlets', 'Waist Belts', 'Bridal Sets'],
    sizeHint: 'e.g. Adjustable, Free size',
  },
  {
    slug: 'brooches',
    label: 'Brooches',
    styleField: 'broochCategory',
    styles: ['Floral', 'Animal & Bird', 'Vintage Cameo', 'Statement'],
    sizeHint: 'e.g. 2 inch, Pin back',
  },
];

export function sectionOf(slug?: string): SectionConfig | undefined {
  return SECTIONS.find((s) => s.slug === slug);
}

export function styleOf(p: Product): string {
  const sec = sectionOf(p.collection);
  if (!sec) return '';
  return (p[sec.styleField] as string | undefined) || '';
}

/** Category id used by the storefront's category tiles and breadcrumbs. */
export function categoryIdFor(section: SectionSlug, style: string): string {
  if (section === 'brooches') return 'cat-brooches';
  const byStyle: Record<string, string> = {
    'Temple Jewellery': 'cat-temple',
    Kundan: 'cat-kundan',
    Polki: 'cat-polki',
    Jadau: 'cat-jadau',
    Meenakari: 'cat-meenakari',
    'Antique Gold': 'cat-antique-gold',
    'Bridal Necklaces': 'cat-bridal',
    'Bridal Earrings': 'cat-jhumkas',
    'Pearl Earrings': 'cat-jhumkas',
    'Ear Cuffs': 'cat-jhumkas',
    'Bridal Bangles': 'cat-bangles',
    'Pearl Bangles': 'cat-bangles',
    Kadas: 'cat-bangles',
    'Maang Tikka': 'cat-maang-tikka',
    'Nethi Chutti': 'cat-maang-tikka',
    'Matha Patti': 'cat-maang-tikka',
    Nath: 'cat-maang-tikka',
    Mookuthi: 'cat-maang-tikka',
    'Waist Belts': 'cat-oddiyanam',
    'Bridal Sets': 'cat-bridal',
  };
  return byStyle[style] || (section === 'bridal-accessories' ? 'cat-accessories' : 'cat-temple');
}

export const FINISHES = [
  'Gold Plated',
  'Antique Gold Plated',
  'Matte Gold Plated',
  'Rose Gold Plated',
  'Micro Gold Plated',
  'Oxidised Silver',
  'Silver Plated',
];

export const COLOURS = [
  'Gold',
  'Antique Gold',
  'Matte Gold',
  'Rose Gold',
  'Silver',
  'Ruby Red',
  'Emerald Green',
  'White',
  'Pearl',
  'Blue',
  'Pink',
  'Purple',
  'Champagne',
  'Black',
  'Multicolour',
];

export const TAGS: Array<NonNullable<Product['collectionTag']> | ''> = ['', 'New arrival', 'Bestseller', 'Bridal', 'Masterpiece'];

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

/** Readable product code, e.g. AP-7K3QXM (no 0/O/1/I to avoid confusion). */
export function newProductCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  bytes.forEach((b) => (out += chars[b % chars.length]));
  return `AP-${out}`;
}

export function formatINR(n: number): string {
  return `₹${Math.round(n || 0).toLocaleString('en-IN')}`;
}
