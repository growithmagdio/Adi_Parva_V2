/**
 * Image sequence for the scroll hero, extracted from three Higgsfield (Hailuo) clips:
 *   clip 0: temple wide shot → necklace close-up
 *   clip 1: necklace → jhumka earring
 *   clip 2: earring → bangles
 * `lg` = 1600×900 landscape frames, `sm` = 608×1080 portrait crops already centred on the jewel for phones.
 */
export const HERO_SEQUENCE = {
  clips: 3,
  perClip: 71,
  poster: '/images/redesign/hero-poster.webp',
  src(i: number, small: boolean) {
    return `/images/hero-seq/${small ? 'sm' : 'lg'}/f${String(i).padStart(3, '0')}.webp`;
  },
  /** Horizontal focus (0–1) used when a landscape frame is cropped on narrow-but-not-phone screens. */
  focusX(t: number) {
    const keys = [
      [0, 0.62],
      [1 / 3, 0.45],
      [2 / 3, 0.27],
      [1, 0.47],
    ];
    for (let k = 1; k < keys.length; k++) {
      const [t1, v1] = keys[k];
      const [t0, v0] = keys[k - 1];
      if (t <= t1) return v0 + ((t - t0) / (t1 - t0)) * (v1 - v0);
    }
    return 0.47;
  },
};
