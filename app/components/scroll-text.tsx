'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from '@/lib/stage';

gsap.registerPlugin(ScrollTrigger);

/** A line that lights up word by word at the speed of the reader's scroll. */
export default function ScrollText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.lit',
        { opacity: 0.16, y: 14, rotateX: -50, transformPerspective: 500 },
        { opacity: 1, y: 0, rotateX: 0, ease: 'none', stagger: 0.35, scrollTrigger: { trigger: ref.current, start: 'top 90%', end: 'top 58%', scrub: 0.4 } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <span ref={ref}>
      {text.split(' ').map((word, i) => <span key={i}><span className="lit">{word}</span>{' '}</span>)}
    </span>
  );
}
