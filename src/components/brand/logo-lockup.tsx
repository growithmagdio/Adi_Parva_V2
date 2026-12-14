import * as React from 'react';
import Link from 'next/link';

export interface LogoLockupProps {
  variant?: 'light' | 'dark';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  priority?: boolean;
  /** Hide the wordmark and show the kolam emblem only. */
  markOnly?: boolean;
}

/**
 * ADI PARVA brand lockup built from the client's own logo artwork:
 * the maroon sikku-kolam emblem with gold dots + the "Adi Parva / The Temple of Tradition" wordmark.
 * On dark (maroon) grounds the artwork is shown in gold via a CSS mask so it never disappears.
 */
export function LogoLockup({ className = '', size = 'md', markOnly = false, variant = 'light' }: LogoLockupProps) {
  const emblem = { sm: 34, md: 46, lg: 58, xl: 76 }[size];
  const wordH = { sm: 26, md: 34, lg: 44, xl: 58 }[size];
  const wordW = Math.round(wordH * (1117 / 231));
  const dark = variant === 'dark';

  const art = (src: string, w: number, h: number) =>
    dark ? (
      <span
        aria-hidden="true"
        className="block bg-[#D9A85A]"
        style={{
          width: w,
          height: h,
          WebkitMaskImage: `url(${src})`,
          maskImage: `url(${src})`,
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
        }}
      />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" width={w} height={h} className="block object-contain" style={{ width: w, height: h }} />
    );

  return (
    <Link
      href="/"
      aria-label="ADI PARVA, The Temple of Tradition: go to home page"
      className={`inline-flex items-center gap-2 sm:gap-2.5 shrink-0 select-none group ${className}`}
    >
      <span className="transition-transform duration-500 group-hover:rotate-45">
        {art('/images/redesign/logo-emblem-only.png', Math.round(emblem * (707 / 677)), emblem)}
      </span>
      {!markOnly && <span className="hidden min-[340px]:block">{art('/images/redesign/logo-wordmark.png', wordW, wordH)}</span>}
    </Link>
  );
}
