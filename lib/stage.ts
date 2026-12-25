// Scroll maths shared by the DOM sections and the tile canvas, so both always agree.

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

/** Holds on every whole step and moves quickly between them. */
export function dwell(x: number) {
  const i = Math.floor(x);
  return i + smooth((x - i - 0.28) / 0.44);
}

/** 0 → 1 while a tall section with a sticky child scrolls past. */
export function stickyProgress(rect: DOMRect, vh: number) {
  return clamp01(-rect.top / Math.max(1, rect.height - vh));
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scroll a stepped sticky section so that step `i` of `n` is on stage. */
export function scrollToStep(section: HTMLElement, i: number, n: number) {
  const rect = section.getBoundingClientRect();
  const top = window.scrollY + rect.top + (rect.height - window.innerHeight) * (n > 1 ? i / (n - 1) : 0);
  if (window.__lenis) window.__lenis.scrollTo(top, { duration: 0.6 });
  else window.scrollTo({ top });
}
