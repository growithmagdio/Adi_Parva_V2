'use client';

import * as React from 'react';
import Link from 'next/link';
import { Instagram, Facebook, Phone, Mail, Check } from 'lucide-react';
import { getSiteConfig } from '@/lib/config/site-config';
import { LogoLockup } from '@/components/brand/logo-lockup';
import { KolamDivider } from './kolam-divider';

const exploreLinks = [
  { label: 'Best Sellers', href: '/collections?sort=best-selling' },
  { label: 'New Arrivals', href: '/collections?sort=latest' },
  { label: 'Temple Necklace', href: '/piece/lakshmi-temple-necklace' },
  { label: 'Antique Haram', href: '/piece/bridal-layered-haram' },
];

const informationLinks = [
  { label: 'Our Legacy', href: '/heritage' },
  { label: 'Customer Support', href: '/contact' },
  { label: 'Shipping & Delivery', href: '/care#shipping' },
  { label: 'Account & Privacy', href: '/account' },
];

const NEWSLETTER_STORAGE_KEY = 'adi_parva_newsletter_v1';

export function Footer() {
  const site = getSiteConfig();
  const [email, setEmail] = React.useState('');
  const [error, setError] = React.useState('');
  const [subscribed, setSubscribed] = React.useState(false);

  const socials = [
    { href: site.social.instagram || 'https://instagram.com', label: 'Instagram', Icon: Instagram },
    { href: site.social.facebook || 'https://facebook.com', label: 'Facebook', Icon: Facebook },
  ];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    try {
      const existing = JSON.parse(localStorage.getItem(NEWSLETTER_STORAGE_KEY) || '[]') as string[];
      if (!existing.includes(cleaned.toLowerCase())) {
        localStorage.setItem(NEWSLETTER_STORAGE_KEY, JSON.stringify([...existing, cleaned.toLowerCase()]));
      }
    } catch {
      // Ignore storage failures cleanly
    }
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="relative mt-10 bg-[#3D0006] text-[#E6DACB]">
      {/* Gopuram-arch crown on the footer edge, in the logo maroon */}
      <svg aria-hidden="true" viewBox="0 0 1440 56" preserveAspectRatio="none" className="absolute -top-[55px] left-0 w-full h-[56px] text-[#3D0006]">
        <path fill="currentColor" d="M0 56V40h560c40 0 60-40 160-40s120 40 160 40h560v16z" />
      </svg>
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-full pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(169,107,11,0.18),transparent_60%)]" />
      <div className="max-w-[1360px] mx-auto px-6 lg:px-10 pt-14 sm:pt-16 pb-10">
        {/* Four-Column Layout: 1 col mobile, 2 cols tablet, 4 cols desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* Column 1 – Brand */}
          <div className="lg:col-span-4 space-y-5">
            <LogoLockup variant="dark" size="lg" />
            <p className="max-w-[38ch] text-[14px] leading-relaxed text-[#E6DACB]/85">
              Preserving the sacred art of traditional jewellery making with handcrafted luxury collections inspired by Indian heritage.
            </p>

            {/* Preserved Contact Details */}
            <div className="space-y-1.5 text-[13px] text-[#E6DACB]/75">
              {site.displayPhone && (
                <a
                  href={`tel:${site.displayPhone.replace(/\s/g, '')}`}
                  className="flex items-center gap-2 hover:text-[#C8923A] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#C8923A]/80 shrink-0" aria-hidden="true" />
                  <span>{site.displayPhone}</span>
                </a>
              )}
              <a
                href={`mailto:${site.contactEmail}`}
                className="flex items-center gap-2 hover:text-[#C8923A] transition-colors break-all"
              >
                <Mail className="w-3.5 h-3.5 text-[#C8923A]/80 shrink-0" aria-hidden="true" />
                <span>{site.contactEmail}</span>
              </a>
            </div>

            {/* Social Icons: Instagram & Facebook */}
            <div className="flex items-center gap-3 pt-1">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`ADI PARVA on ${label}`}
                  className="w-9 h-9 rounded-[2px] border border-[#C8923A]/30 flex items-center justify-center text-[#C8923A]/90 hover:text-[#FBF6EE] hover:border-[#C8923A] transition-colors"
                >
                  <Icon className="w-4 h-4 stroke-[1.7]" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2 – Explore */}
          <nav aria-label="Explore" className="lg:col-span-2">
            <h2 className="font-label text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C8923A]">
              EXPLORE
            </h2>
            <ul className="mt-4 space-y-1.5">
              {exploreLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="inline-flex min-h-[34px] items-center text-[14px] text-[#E6DACB]/90 hover:text-[#C8923A] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3 – Information */}
          <nav aria-label="Information" className="lg:col-span-3">
            <h2 className="font-label text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C8923A]">
              INFORMATION
            </h2>
            <ul className="mt-4 space-y-1.5">
              {informationLinks.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="inline-flex min-h-[34px] items-center text-[14px] text-[#E6DACB]/90 hover:text-[#C8923A] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 4 – Stay Informed */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="font-label text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C8923A]">
              STAY INFORMED
            </h2>
            <p className="text-[14px] leading-relaxed text-[#E6DACB]/85">
              Join the Adi Parva inner circle and get updates on new launches.
            </p>
            {subscribed ? (
              <p
                role="status"
                className="flex items-center gap-2 py-2.5 px-3 border border-[#C8923A]/35 bg-[#3A140B] rounded-[2px] text-[13px] text-[#FBF6EE]"
              >
                <Check className="w-4 h-4 text-[#C8923A] shrink-0" />
                <span>Welcome to the ADI PARVA inner circle.</span>
              </p>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="flex gap-2">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  autoComplete="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!error}
                  className="flex-1 min-w-0 h-10 px-3 bg-[#1E0803] border border-[#C8923A]/30 rounded-[2px] text-[13px] text-[#FBF6EE] placeholder:text-[#E6DACB]/50 focus:border-[#C8923A] outline-none"
                />
                <button
                  type="submit"
                  className="h-10 px-4 shrink-0 bg-[#C8923A] text-[#3D0006] hover:bg-[#D9A85A] font-label text-[10.5px] font-semibold uppercase tracking-[0.2em] rounded-[2px] transition-colors cursor-pointer"
                >
                  JOIN
                </button>
              </form>
            )}
            {error && <p className="text-[12px] text-[#F2B8B5]">{error}</p>}
          </div>
        </div>

        {/* Bottom Divider & Copyright + Payments */}
        <div className="mt-12 pt-8 border-t border-[#C8923A]/20 space-y-6">
          <KolamDivider />
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <ul className="flex flex-wrap justify-center gap-2" aria-label="Payment methods">
              {['UPI', 'Visa', 'Mastercard', 'RuPay', 'Net Banking', 'COD'].map((m) => (
                <li
                  key={m}
                  className="px-2.5 py-1 border border-[#C8923A]/25 bg-[#3A140B] font-label text-[10px] font-semibold uppercase tracking-[0.12em] text-[#EAE0D2]"
                >
                  {m}
                </li>
              ))}
            </ul>
            <p className="font-label text-[10.5px] uppercase tracking-[0.16em] text-[#E6DACB]/75 text-center md:text-right">
              © 2026 ADI PARVA, THE TEMPLE OF TRADITION
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
