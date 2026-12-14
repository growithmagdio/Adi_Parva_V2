import * as React from 'react';
import { KolamDivider } from './kolam-divider';

interface SectionHeadingProps {
  label: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: 'center' | 'left';
  id?: string;
  className?: string;
}

/** Playfair Bold heading with the last word in gold italic. */
function withGoldLastWord(title: React.ReactNode) {
  if (typeof title !== 'string') return title;
  const trimmed = title.trim();
  const i = trimmed.lastIndexOf(' ');
  if (i < 0) return <em className="italic text-[#8A5508]">{trimmed}</em>;
  return (
    <>
      {trimmed.slice(0, i)} <em className="italic text-[#8A5508]">{trimmed.slice(i + 1)}</em>
    </>
  );
}

/** Small gold uppercase label, maroon Playfair heading, gold diamond divider. */
export function SectionHeading({ label, title, intro, align = 'center', id, className = '' }: SectionHeadingProps) {
  const center = align === 'center';
  return (
    <div className={`${center ? 'text-center mx-auto' : 'text-left'} max-w-[680px] ${className}`}>
      <p className="label-caps">{label}</p>
      <h2 id={id} className="mt-3 font-serif font-bold text-[30px] sm:text-[38px] lg:text-[44px] leading-[1.12] text-[#5D010A]">
        {withGoldLastWord(title)}
      </h2>
      <KolamDivider className={`mt-5 ${center ? '' : 'mx-0 justify-start'}`} />
      {intro && <p className="mt-5 text-[15.5px] sm:text-[16.5px] leading-relaxed text-[#6B5E55]">{intro}</p>}
    </div>
  );
}
