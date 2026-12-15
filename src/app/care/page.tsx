import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Sparkles, RefreshCw, Award, Truck, PackageCheck, Undo2, BadgeCheck, ArrowRight } from 'lucide-react';
import { Header } from '@/components/storefront/header';
import { Footer } from '@/components/storefront/footer';
import { SectionHeading } from '@/components/storefront/section-heading';

export const metadata: Metadata = {
  title: 'Care, Shipping, Returns & Quality',
  description: 'How to care for your ADI PARVA jewellery, plus our shipping, returns and quality promise.',
};

const sections = [
  { id: 'care', label: 'Jewellery Care' },
  { id: 'shipping', label: 'Shipping' },
  { id: 'returns', label: 'Returns' },
  { id: 'certification', label: 'Our Quality' },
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
                { Icon: ShieldCheck, title: 'Gold-plated finish', body: 'Wipe gently with a soft, dry cloth after wearing. Keep away from water, perfume, hairspray and sweat, which can dull the plating over time.' },
                { Icon: Sparkles, title: 'Kundan, AD & kemp stones', body: 'Keep stone settings dry and away from humidity. Do not soak them or use ultrasonic cleaners.' },
                { Icon: RefreshCw, title: 'Storage', body: 'Store each piece on its own in the box provided so stones and surfaces do not scratch each other.' },
                { Icon: Award, title: 'Wear it last', body: 'Put your jewellery on after make-up and perfume, and take it off before bathing, swimming or exercise.' },
              ]}
            />
          </section>

          <section id="shipping" aria-labelledby="shipping-title" className="scroll-mt-28">
            <SectionHeading id="shipping-title" align="left" label="Shipping" title="Shipping & Delivery" />
            <CardGrid
              cards={[
                { Icon: Truck, title: 'Free shipping above INR 1,999', body: 'Orders above INR 1,999 ship free anywhere in India. Shipping charges for smaller orders are shown at checkout.' },
                { Icon: PackageCheck, title: 'Safe, gift-ready packing', body: 'Every order is packed carefully in an Adi Parva box. You will receive tracking details once it ships.' },
                { Icon: ShieldCheck, title: 'Cash on delivery', body: 'Cash on delivery is available. Any limits on COD for your order are shown at checkout.' },
              ]}
            />
          </section>

          <section id="returns" aria-labelledby="returns-title" className="scroll-mt-28">
            <SectionHeading id="returns-title" align="left" label="Returns" title="Returns & Exchanges" />
            <CardGrid
              cards={[
                { Icon: Undo2, title: '7-day inspection', body: 'Inspect your piece at home. If something is not right, contact us within 7 days of delivery to start a return or exchange.' },
                { Icon: PackageCheck, title: 'Condition', body: 'Pieces must be unworn, with tags and original packaging included.' },
              ]}
            />
          </section>

          <section id="certification" aria-labelledby="cert-title" className="scroll-mt-28">
            <SectionHeading id="cert-title" align="left" label="Our quality" title="What You Are Buying" />
            <CardGrid
              cards={[
                { Icon: BadgeCheck, title: 'Gold-plated covering jewellery', body: 'Adi Parva pieces are gold-plated (covering) jewellery on a brass or alloy base, set with kemp, AD, kundan and faux-pearl stones. They are not solid gold.' },
                { Icon: Award, title: 'Quality checked', body: 'Every piece is checked for finish, stone setting and clasps before it is packed and shipped to you.' },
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
