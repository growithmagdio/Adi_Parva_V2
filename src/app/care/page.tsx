import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Sparkles, RefreshCw, Award, Truck, PackageCheck, Undo2, BadgeCheck, ArrowRight } from 'lucide-react';
import { Header } from '@/components/storefront/header';
import { Footer } from '@/components/storefront/footer';
import { SectionHeading } from '@/components/storefront/section-heading';

export const metadata: Metadata = {
  title: 'Care, Shipping, Returns & Certification',
  description: 'How to care for your ADI PARVA jewellery, plus our shipping, returns and certification policies.',
};

const sections = [
  { id: 'care', label: 'Jewellery Care' },
  { id: 'shipping', label: 'Shipping' },
  { id: 'returns', label: 'Returns' },
  { id: 'certification', label: 'Certification' },
];

type Card = { Icon: typeof ShieldCheck; title: string; body: string };

function CardGrid({ cards }: { cards: Card[] }) {
  return (
    <ul className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5">
      {cards.map(({ Icon, title, body }) => (
        <li key={title} className="bg-white border border-[#EADFCB] rounded-[3px] p-6 sm:p-7">
          <Icon className="w-6 h-6 text-[#8A5508] stroke-[1.5]" aria-hidden="true" />
          <h3 className="mt-3 font-serif text-[20px] font-bold text-[#2A1B17]">{title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-[#6B5E55]">{body}</p>
        </li>
      ))}
    </ul>
  );
}

export default function CarePage() {
  return (
    <div className="min-h-screen bg-[#FBF6EE] flex flex-col">
      <Header />

      <main className="flex-1">
        <section className="bg-dots border-b border-[#EADFCB] py-14 sm:py-16">
          <div className="max-w-[1100px] mx-auto px-5 sm:px-8">
            <SectionHeading
              label="Customer care"
              title="Care, Shipping & Returns"
              intro="Everything you need to know about looking after your jewellery and receiving it safely."
            />
            <nav aria-label="On this page" className="mt-8 flex flex-wrap justify-center gap-2">
              {sections.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="h-11 px-5 inline-flex items-center bg-white border border-[#EADFCB] hover:border-[#8A5508] font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2A1B17] rounded-[2px]"
                >
                  {s.label}
                </a>
              ))}
            </nav>
          </div>
        </section>

        <div className="max-w-[1100px] mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-20">
          <section id="care" aria-labelledby="care-title" className="scroll-mt-28">
            <SectionHeading id="care-title" align="left" label="Jewellery care" title="Caring for Your Pieces" />
            <CardGrid
              cards={[
                { Icon: ShieldCheck, title: '22K temple gold', body: 'Wipe gently with a soft, lint-free cloth. Keep away from perfume, hairspray and chemicals, which can dull the antique finish.' },
                { Icon: Sparkles, title: 'Kundan & Polki', body: 'Keep stone settings dry and away from humidity. Do not soak them or use ultrasonic cleaners.' },
                { Icon: RefreshCw, title: 'Storage', body: 'Store each piece on its own in the box provided so stones and surfaces do not scratch each other.' },
                { Icon: Award, title: 'Polish & inspection', body: 'Contact us for inspection, re-stringing or refinishing of your piece.' },
              ]}
            />
          </section>

          <section id="shipping" aria-labelledby="shipping-title" className="scroll-mt-28">
            <SectionHeading id="shipping-title" align="left" label="Shipping" title="Shipping & Delivery" />
            <CardGrid
              cards={[
                { Icon: Truck, title: 'Free shipping above INR 1,999', body: 'Orders above INR 1,999 ship free anywhere in India. Shipping charges for smaller orders are shown at checkout.' },
                { Icon: PackageCheck, title: 'Insured, tamper-evident packing', body: 'Every order is insured and packed in tamper-evident packaging. You will receive tracking details once it ships.' },
                { Icon: ShieldCheck, title: 'Cash on delivery', body: 'Cash on delivery is available. Any limits on COD for your order are shown at checkout.' },
              ]}
            />
          </section>

          <section id="returns" aria-labelledby="returns-title" className="scroll-mt-28">
            <SectionHeading id="returns-title" align="left" label="Returns" title="Returns & Exchanges" />
            <CardGrid
              cards={[
                { Icon: Undo2, title: '7-day inspection', body: 'Inspect your piece at home. If something is not right, contact us within 7 days of delivery to start a return or exchange.' },
                { Icon: PackageCheck, title: 'Condition', body: 'Pieces must be unworn, with tags, certificate and original packaging included.' },
              ]}
            />
          </section>

          <section id="certification" aria-labelledby="cert-title" className="scroll-mt-28">
            <SectionHeading id="cert-title" align="left" label="Certification" title="Certification & Authenticity" />
            <CardGrid
              cards={[
                { Icon: BadgeCheck, title: 'BIS hallmarked gold', body: 'Our 22K gold pieces carry the BIS hallmark, your assurance of purity.' },
                { Icon: Award, title: 'Certificate of authenticity', body: 'Every piece comes with a certificate describing its metal, stones and craftsmanship.' },
              ]}
            />
          </section>

          <div className="text-center border-t border-[#EADFCB] pt-14">
            <h2 className="font-serif text-[26px] font-bold text-[#5D010A]">Need help with an order?</h2>
            <p className="mt-2 text-[15px] text-[#6B5E55]">Our team is happy to help with care, delivery or returns.</p>
            <Link
              href="/contact"
              className="mt-6 h-12 px-7 inline-flex items-center gap-2.5 bg-[#5D010A] text-[#FBF6EE] hover:bg-[#3D0006] font-label text-[12px] font-semibold uppercase tracking-[0.18em] rounded-[2px]"
            >
              Contact Us <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
