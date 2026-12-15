/* eslint-disable @next/next/no-img-element */
'use client';

import { ImageOff } from 'lucide-react';

/** Product thumbnail. Plain <img> so it works for local paths, Firebase URLs and demo data: URLs alike. */
export function Thumb({ src, alt, size = 48 }: { src?: string; alt: string; size?: number }) {
  return (
    <span
      className="relative shrink-0 overflow-hidden rounded-lg bg-[#F5ECDD] border border-[#EADFCB] grid place-items-center"
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt={alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <ImageOff className="w-4 h-4 text-[#B4A79C]" aria-hidden />
      )}
    </span>
  );
}
