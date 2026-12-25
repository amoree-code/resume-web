'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitReveal from './split-reveal';
import WordCycle from './word-cycle';
import { reducedMotion } from '@/lib/stage';
import { PERSON } from '@/lib/site';

gsap.registerPlugin(ScrollTrigger);

const LINES = ['Web platforms', 'engineered for'];
const FOR = ['government', 'enterprise', 'SaaS'];

export default function HeroTitle() {
  const ref = useRef<HTMLHeadingElement>(null);

  // on the way out each line leaves at its own speed
  useEffect(() => {
    if (reducedMotion()) return;
    // on phones the intro is still being read below, so the lines wait longer and travel less
    const phone = window.innerWidth < 860 || window.innerHeight <= 500;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.hero-line').forEach((line, i) => {
        gsap.fromTo(line, { x: 0, rotate: 0, opacity: 1 }, {
          x: phone ? -30 - i * 20 : -90 - i * 130, rotate: -3 - i * 2, opacity: 0, ease: 'none', transformOrigin: '0% 100%',
          scrollTrigger: { trigger: ref.current, start: phone ? 'top 2%' : 'top 12%', end: 'bottom top', scrub: true },
        });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <h1 ref={ref} className="hero-title" aria-label={`${PERSON.name}, ${PERSON.shortTitle}: web platforms engineered for government, enterprise and SaaS.`}>
      <span className="hero-name" aria-hidden="true">{PERSON.name}, {PERSON.shortTitle}</span>
      {LINES.map((line, i) => (
        <span key={line} className="hero-line" aria-hidden="true">
          <SplitReveal as="span" trigger="mount" delay={0.05 + i * 0.08} text={line} />
        </span>
      ))}
      <span className="hero-line" aria-hidden="true"><WordCycle words={FOR} /></span>
    </h1>
  );
}
