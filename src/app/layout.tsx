import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

// Fonts are self-hosted (src/app/fonts) so pages render without a Google Fonts round trip.
// Headings
const playfair = localFont({
  variable: '--nf-playfair',
  display: 'swap',
  src: [
    { path: './fonts/playfair-display-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/playfair-display-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/playfair-display-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/playfair-display-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: './fonts/playfair-display-latin-700-italic.woff2', weight: '700', style: 'italic' },
  ],
  fallback: ['Georgia', 'serif'],
});

// Logo wordmark
const cinzel = localFont({
  variable: '--nf-cinzel',
  display: 'swap',
  src: [
    { path: './fonts/cinzel-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/cinzel-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  fallback: ['Georgia', 'serif'],
});

// Labels, navigation, buttons
const montserrat = localFont({
  variable: '--nf-montserrat',
  display: 'swap',
  src: [
    { path: './fonts/montserrat-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/montserrat-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  fallback: ['system-ui', 'sans-serif'],
});

// Body
const jost = localFont({
  variable: '--nf-jost',
  display: 'swap',
  src: [
    { path: './fonts/jost-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/jost-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  fallback: ['system-ui', 'sans-serif'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://adi-parva-v2.vercel.app'),
  title: {
    default: 'ADI PARVA | The Temple of Tradition',
    template: '%s | ADI PARVA',
  },
  description:
    'Gold-plated South Indian temple, Kundan, Polki-style and bridal covering jewellery. Free shipping above INR 1,999 and cash on delivery available.',
  openGraph: {
    title: 'ADI PARVA | The Temple of Tradition',
    description: 'Gold-plated South Indian temple, Kundan, Polki-style and bridal covering jewellery.',
    images: ['/images/hero/hero-temple-necklace.jpg'],
    type: 'website',
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icon.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${cinzel.variable} ${montserrat.variable} ${jost.variable}`}
    >
      <body className="min-h-screen bg-[#FBF6EE] text-[#6B5E55] antialiased font-sans selection:bg-[#5D010A] selection:text-[#FBF6EE]">
        {children}
      </body>
    </html>
  );
}
