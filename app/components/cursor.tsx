'use client';

import { useEffect, useRef } from 'react';
import { starPoints } from '@/lib/star';

const POINTS = starPoints(50, 50, 50);

/**
 * The mouse pointer as a glazed star. It has four types, set by what is under it:
 * a plain star, a wide turquoise star on links and buttons, the same with a word
 * beside it (`data-cursor`, or a link that leaves the site), and a small one over text.
 * Touch screens and reduced motion keep the system pointer.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const root = document.documentElement;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.classList.add('star-cursor');

    let over: Element | null = null;
    const read = (target: Element | null) => {
      if (target === over) return;
      over = target;
      const hit = target?.closest<HTMLElement>('a, button:not(:disabled)');
      const word = hit?.dataset.cursor ?? (hit?.matches('a[target="_blank"]') ? 'Visit' : '');
      if (word) label.current!.textContent = word;
      el.dataset.type = word ? 'label' : hit ? 'link' : target?.closest('p, li, dd, dt') ? 'text' : 'star';
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      el.dataset.seen = 'true';
      read(e.target as Element);
    };
    const leave = () => { el.dataset.seen = 'false'; };
    const down = () => { el.dataset.down = 'true'; };
    const up = () => { el.dataset.down = 'false'; };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    root.addEventListener('pointerleave', leave);
    return () => {
      root.classList.remove('star-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      root.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <svg className="cursor-star" viewBox="0 0 100 100"><polygon points={POINTS} /></svg>
      <span ref={label} className="cursor-label" />
    </div>
  );
}
