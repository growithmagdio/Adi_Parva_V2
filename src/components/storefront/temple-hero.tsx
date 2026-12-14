'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useScroll, useMotionValueEvent, motion, AnimatePresence } from 'framer-motion';
import { HERO_SEQUENCE } from './temple-hero-frames';

/**
 * Scroll-driven temple hero.
 * A pinned canvas scrubs through an image sequence filmed inside a Thanjavur-style temple corridor:
 * wide shot of the model → push-in to the necklace → glide to the jhumkas → glide down to the bangles.
 * Each stop holds for a moment with its own caption while the frame keeps a slow zoom.
 */

type Stage = {
  id: string;
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  copy: string;
  cta?: { label: string; href: string };
  /** progress window [start, end] in which the caption is visible */
  window: [number, number];
  /** which side the caption sits on (desktop) so it never covers the jewel */
  side?: 'left' | 'right';
};

const STAGES: Stage[] = [
  {
    id: 'temple',
    index: '00',
    eyebrow: 'The Temple of Tradition',
    title: (
      <>
        Jewels of a Thousand‑Year <em className="italic text-[#D9A85A]">Dynasty</em>
      </>
    ),
    copy: 'Handcrafted temple, Kundan and bridal jewellery, shaped by artisan families who carry generations of South Indian craft in their hands.',
    cta: { label: 'Shop Collection', href: '/collections' },
    window: [0, 0.075],
  },
  {
    id: 'necklace',
    index: '01',
    eyebrow: 'The Necklace',
    title: (
      <>
        The Lakshmi <em className="italic text-[#D9A85A]">Haaram</em>
      </>
    ),
    copy: 'Hand‑chased antique gold, ruby kemp stones and a cascade of pearl drops — worn close to the heart.',
    cta: { label: 'Explore Necklaces', href: '/collections/necklaces' },
    window: [0.3, 0.42],
  },
  {
    id: 'earrings',
    index: '02',
    eyebrow: 'The Earrings',
    title: (
      <>
        Temple <em className="italic text-[#D9A85A]">Jhumkas</em>
      </>
    ),
    copy: 'Bell‑shaped jhumkas with kemp rubies and swaying pearls that catch every glance and every lamp‑light.',
    cta: { label: 'Explore Earrings', href: '/collections/earrings' },
    window: [0.62, 0.72],
    side: 'right',
  },
  {
    id: 'bangles',
    index: '03',
    eyebrow: 'The Bangles',
    title: (
      <>
        Stacked in <em className="italic text-[#D9A85A]">Gold</em>
      </>
    ),
    copy: 'Antique gold kemp bangles, made to be stacked, gifted and passed down from mother to daughter.',
    cta: { label: 'Explore Bangles', href: '/collections/bangles' },
    window: [0.9, 1.01],
  },
];

/** Scroll progress at which each clip starts/ends (wide→necklace, necklace→ear, ear→bangles). */
const CLIPS: [number, number][] = [
  [0.075, 0.3],
  [0.42, 0.62],
  [0.72, 0.9],
];

function clamp(v: number, a = 0, b = 1) {
  return Math.min(b, Math.max(a, v));
}
function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Map overall scroll progress → a fractional frame index and an extra "hold" zoom. */
function progressToFrame(p: number, perClip: number) {
  for (let i = 0; i < CLIPS.length; i++) {
    const [a, b] = CLIPS[i];
    if (p < a) {
      // holding before this clip
      const holdStart = i === 0 ? 0 : CLIPS[i - 1][1];
      const hold = clamp((p - holdStart) / Math.max(0.0001, a - holdStart));
      return { frame: i * perClip, zoom: 1 + 0.07 * ease(hold) };
    }
    if (p <= b) {
      const t = ease(clamp((p - a) / (b - a)));
      return { frame: i * perClip + t * (perClip - 1), zoom: 1 + 0.07 * (1 - t) };
    }
  }
  const last = CLIPS[CLIPS.length - 1][1];
  const hold = clamp((p - last) / (1 - last));
  return { frame: CLIPS.length * perClip - 1, zoom: 1 + 0.07 * ease(hold) };
}

export function TempleHero() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const imagesRef = React.useRef<(HTMLImageElement | null)[]>([]);
  const stateRef = React.useRef({ frame: 0, zoom: 1 });
  const rafRef = React.useRef<number | null>(null);
  const smallRef = React.useRef(false);
  const [active, setActive] = React.useState(0);
  const [loaded, setLoaded] = React.useState(0);
  const [reduced, setReduced] = React.useState(false);

  const total = HERO_SEQUENCE.perClip * HERO_SEQUENCE.clips;

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  const draw = React.useCallback(() => {
    rafRef.current = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { frame, zoom } = stateRef.current;
    const target = Math.round(frame);
    // nearest loaded frame so the scrub never shows a blank canvas
    let img: HTMLImageElement | null = null;
    for (let d = 0; d < total; d++) {
      const a = imagesRef.current[target - d];
      if (a && a.complete && a.naturalWidth) { img = a; break; }
      const b = imagesRef.current[target + d];
      if (b && b.complete && b.naturalWidth) { img = b; break; }
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    if (!img) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(canvas.width / iw, canvas.height / ih) * zoom;
    const dw = iw * scale;
    const dh = ih * scale;
    // focus point: subject sits right of centre in the wide shot, centred in the close-ups
    const focusX = smallRef.current ? 0.5 : HERO_SEQUENCE.focusX(frame / (total - 1));
    const focusY = 0.42;
    let dx = canvas.width / 2 - dw * focusX;
    let dy = canvas.height / 2 - dh * focusY;
    dx = Math.min(0, Math.max(canvas.width - dw, dx));
    dy = Math.min(0, Math.max(canvas.height - dh, dy));
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, dw, dh);
  }, [total]);

  const requestDraw = React.useCallback(() => {
    if (rafRef.current == null) rafRef.current = requestAnimationFrame(draw);
  }, [draw]);

  // Preload the sequence: first frame of every clip first, then the rest in order.
  React.useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const small = window.innerWidth < 768 && window.innerHeight > window.innerWidth;
    smallRef.current = small;
    const order: number[] = [];
    for (let c = 0; c < HERO_SEQUENCE.clips; c++) order.push(c * HERO_SEQUENCE.perClip);
    for (let i = 0; i < total; i++) if (!order.includes(i)) order.push(i);
    let cancelled = false;
    let count = 0;
    let cursor = 0;
    const next = () => {
      if (cancelled || cursor >= order.length) return;
      const i = order[cursor++];
      const img = new Image();
      img.decoding = 'async';
      img.src = HERO_SEQUENCE.src(i, small);
      img.onload = img.onerror = () => {
        if (cancelled) return;
        count++;
        if (count % 8 === 0 || count === total) setLoaded(count);
        requestDraw();
        next();
      };
      imagesRef.current[i] = img;
    };
    for (let k = 0; k < 6; k++) next();
    const onResize = () => requestDraw();
    window.addEventListener('resize', onResize);
    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
    };
  }, [requestDraw, total]);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    stateRef.current = progressToFrame(p, HERO_SEQUENCE.perClip);
    requestDraw();
    let idx = 0;
    STAGES.forEach((s, i) => {
      if (p >= s.window[0] - 0.02) idx = i;
    });
    const inWindow = STAGES[idx] && p >= STAGES[idx].window[0] - 0.02 && p <= STAGES[idx].window[1];
    setActive(inWindow ? idx : -1);
  });

  const jumpTo = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const s = STAGES[i];
    const mid = i === 0 ? 0 : (s.window[0] + s.window[1]) / 2;
    const top = el.offsetTop + (el.offsetHeight - window.innerHeight) * mid;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  };

  const stage = active >= 0 ? STAGES[active] : null;
  const side = stage?.side ?? 'left';
  const pct = Math.round((loaded / total) * 100);

  return (
    <section
      ref={sectionRef}
      aria-label="Adi Parva: a walk through the temple — necklace, earrings and bangles"
      className="relative bg-[#1A0503]"
      style={{ height: reduced ? 'auto' : '520vh' }}
    >
      <div
        className={`${reduced ? 'relative' : 'sticky'} top-[60px] lg:top-[64px] h-[calc(100svh-60px)] lg:h-[calc(100svh-64px)] overflow-hidden`}
      >
        {/* Poster under the canvas so something is visible before the first frame decodes */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-[68%_40%]"
          style={{ backgroundImage: `url(${HERO_SEQUENCE.poster})` }}
        />
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />

        {/* Cinematic grading: maroon-black vignette from the logo palette for legible type */}
        <div
          aria-hidden="true"
          className="sm:hidden absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(0deg, rgba(26,5,3,0.92) 0%, rgba(26,5,3,0.6) 38%, rgba(26,5,3,0) 62%)' }}
        />
        <div
          aria-hidden="true"
          className={`hidden sm:block absolute inset-0 pointer-events-none transition-opacity duration-700 ${side === 'right' ? 'opacity-0' : 'opacity-100'}`}
          style={{
            background:
              'linear-gradient(90deg, rgba(26,5,3,0.86) 0%, rgba(26,5,3,0.55) 34%, rgba(26,5,3,0.0) 62%), linear-gradient(0deg, rgba(26,5,3,0.6) 0%, rgba(26,5,3,0) 30%)',
          }}
        />
        <div
          aria-hidden="true"
          className={`hidden sm:block absolute inset-0 pointer-events-none transition-opacity duration-700 ${side === 'right' ? 'opacity-100' : 'opacity-0'}`}
          style={{
            background:
              'linear-gradient(270deg, rgba(26,5,3,0.88) 0%, rgba(26,5,3,0.55) 34%, rgba(26,5,3,0.0) 60%), linear-gradient(0deg, rgba(26,5,3,0.6) 0%, rgba(26,5,3,0) 30%)',
          }}
        />
        <div aria-hidden="true" className="absolute inset-3 sm:inset-5 border border-[#D9A85A]/25 pointer-events-none" />

        {/* Caption */}
        <div
          className={`relative z-10 h-full max-w-[1360px] mx-auto px-6 sm:px-10 sm:pr-40 flex items-end sm:items-center pb-10 sm:pb-0 ${
            side === 'right' ? 'sm:justify-end sm:text-right' : ''
          }`}
        >
          <AnimatePresence mode="wait">
            {stage && (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-[560px]"
              >
                <p className={`flex items-center gap-3 ${side === 'right' ? 'sm:justify-end' : ''} font-label text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.26em] text-[#D9A85A]`}>
                  <span className="font-display text-[13px] tracking-[0.1em] text-[#FBF6EE]/70">{stage.index}</span>
                  <span className="w-8 h-px bg-[#D9A85A]/70" aria-hidden="true" />
                  {stage.eyebrow}
                </p>
                {active === 0 ? (
                  <h1 className="mt-4 font-serif font-bold text-[38px] leading-[1.06] sm:text-[56px] lg:text-[68px] !text-[#FBF6EE]">
                    {stage.title}
                  </h1>
                ) : (
                  <h2 className="mt-3 sm:mt-4 font-serif font-bold text-[32px] leading-[1.06] sm:text-[52px] lg:text-[62px] !text-[#FBF6EE]">
                    {stage.title}
                  </h2>
                )}
                <p className={`mt-3 sm:mt-5 max-w-[46ch] text-[14.5px] sm:text-[17px] leading-relaxed text-[#FBF6EE]/85 ${side === 'right' ? 'sm:ml-auto' : ''} ${active > 0 ? 'hidden sm:block' : ''}`}>
                  {stage.copy}
                </p>
                {stage.cta && (
                  <div className={`mt-5 sm:mt-7 flex flex-wrap gap-3 ${side === 'right' ? 'sm:justify-end' : ''}`}>
                    <Link
                      href={stage.cta.href}
                      className="h-12 px-7 inline-flex items-center gap-2.5 bg-[#5D010A] text-[#FBF6EE] border border-[#D9A85A]/60 font-label text-[11.5px] font-semibold uppercase tracking-[0.18em] hover:bg-[#3D0006] transition-colors"
                    >
                      {stage.cta.label} <ArrowRight className="w-4 h-4" />
                    </Link>
                    {active === 0 && (
                      <Link
                        href="/heritage"
                        className="h-12 px-7 inline-flex items-center border border-[#FBF6EE]/50 text-[#FBF6EE] font-label text-[11.5px] font-semibold uppercase tracking-[0.18em] hover:bg-[#FBF6EE]/10 transition-colors"
                      >
                        Our Story
                      </Link>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Stage rail */}
        <nav aria-label="Hero chapters" className="absolute z-10 right-4 sm:right-8 top-1/2 -translate-y-1/2 hidden sm:flex flex-col gap-4">
          {STAGES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => jumpTo(i)}
              className="group flex items-center justify-end gap-3"
              aria-label={`Go to ${s.eyebrow}`}
              aria-current={active === i ? 'step' : undefined}
            >
              <span
                className={`hidden md:block font-label text-[10px] font-semibold uppercase tracking-[0.2em] transition-opacity ${
                  active === i ? 'opacity-100 text-[#D9A85A]' : 'opacity-0 group-hover:opacity-80 text-[#FBF6EE]'
                }`}
              >
                {s.eyebrow.replace('The ', '')}
              </span>
              <span
                className={`block rotate-45 transition-all duration-300 ${
                  active === i ? 'w-3 h-3 bg-[#D9A85A]' : 'w-2 h-2 border border-[#FBF6EE]/70'
                }`}
              />
            </button>
          ))}
        </nav>

        {/* Scroll cue + loader */}
        <div className="absolute z-10 bottom-5 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-1.5 text-[#FBF6EE]/80">
          {active === 0 && (
            <>
              <span className="font-label text-[10px] uppercase tracking-[0.28em]">Scroll to discover</span>
              <ChevronDown className="w-4 h-4 animate-bounce" />
            </>
          )}
        </div>
        {pct < 100 && (
          <div className="absolute z-10 left-0 bottom-0 h-[2px] bg-[#D9A85A]/80 transition-[width]" style={{ width: `${pct}%` }} aria-hidden="true" />
        )}
      </div>
    </section>
  );
}
