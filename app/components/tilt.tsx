'use client';

import { useEffect } from 'react';

const TARGETS = '.tree-card, .hero-stat, [data-tilt]';

// Tilts whichever card is under the mouse toward it, in real perspective.
export default function Tilt() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let current: HTMLElement | null = null;
    const reset = () => {
      if (current) current.style.transform = '';
      current = null;
    };
    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>(TARGETS) ?? null;
      if (el !== current) reset();
      if (!el) return;
      current = el;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${-y * 9}deg) rotateY(${x * 11}deg) translateZ(10px)`;
    };
    document.addEventListener('pointermove', move);
    return () => {
      document.removeEventListener('pointermove', move);
      reset();
    };
  }, []);
  return null;
}
