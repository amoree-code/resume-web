'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionMark from './section-mark';
import SplitReveal from './split-reveal';
import Words from './words';
import { clamp01, dwell, reducedMotion, scrollToStep } from '@/lib/stage';
import { partSlug, type ProjectPart } from '@/lib/portfolio';
import type { FormationName } from '@/lib/formations';

gsap.registerPlugin(ScrollTrigger);

const GLAZES = ['gold', 'turquoise', 'cream'];

/** The products inside one project: slabs swing up one after another as the tiles act each one out. */
export default function ProjectParts({ title, parts, shapes }: { title: string; parts: ProjectPart[]; shapes: FormationName[] }) {
  const section = useRef<HTMLElement>(null);
  const slabs = useRef<(HTMLElement | null)[]>([]);
  const [at, setAt] = useState(0);
  const n = parts.length;

  useEffect(() => {
    const linked = parts.findIndex((p) => `#${partSlug(p.name)}` === window.location.hash);
    if (reducedMotion()) {
      if (linked > 0) slabs.current[linked]?.scrollIntoView();
      return;
    }
    const turn = (progress: number) => {
      const pos = dwell(progress * (n - 1));
      slabs.current.forEach((slab, i) => {
        if (!slab) return;
        const hidden = Math.abs(i - pos) >= 0.8;
        if (hidden && slab.style.visibility === 'hidden') return;
        const ahead = Math.max(0, i - pos);
        const gone = Math.max(0, pos - i);
        slab.style.transform = `translate3d(0, ${ahead * 85 - gone * 14}%, ${-gone * 320}px) rotateX(${-ahead * 62 + gone * 24}deg)`;
        slab.style.opacity = `${1 - clamp01((ahead + gone - 0.35) / 0.4)}`;
        slab.style.visibility = ahead + gone < 0.8 ? 'visible' : 'hidden';
        slab.dataset.current = `${ahead + gone < 0.5}`;
      });
      setAt(Math.round(pos));
    };
    turn(0);
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => turn(self.progress),
      onRefresh: (self) => turn(self.progress),
    });
    // a link to one product opens the page on that product
    const t = linked >= 0 ? setTimeout(() => section.current && scrollToStep(section.current, linked, n), 350) : undefined;
    return () => {
      clearTimeout(t);
      st.kill();
    };
  }, [n, parts]);

  return (
    <section ref={section} className="parts" data-scene={shapes.join(' ')} style={{ '--n': n } as React.CSSProperties}>
      <div className="parts-stage wrap">
        <div className="parts-copy">
          <div>
            <SectionMark no={1} label="Products" />
            <SplitReveal className="title" text={`Inside *${title}*`} />
          </div>
          <div className="deck">
            {parts.map((part, i) => (
              <article key={part.name} ref={(el) => { slabs.current[i] = el; }} className={`deck-slab slab glaze-${GLAZES[i % 3]}`}>
                <h3><Words by="letter" when="parent" text={part.name} /></h3>
                <ul>
                  {part.highlights.map((h, k) => <li key={h}><Words when="parent" delay={0.05 + k * 0.03} text={h} /></li>)}
                </ul>
                <p className="fly-tags"><Words when="parent" delay={0.15} text={part.tags.join(', ')} /></p>
                {part.link && <a className="fly-link" href={part.link} target="_blank" rel="noreferrer">Open {part.name}</a>}
              </article>
            ))}
          </div>
          <div className="part-tabs" role="group" aria-label="Products">
            {parts.map((p, i) => (
              <button key={p.name} type="button" aria-current={at === i ? 'true' : undefined} onClick={() => section.current && scrollToStep(section.current, i, n)}>{p.name}</button>
            ))}
          </div>
        </div>
        <div className="about-box" data-box aria-hidden="true" />
      </div>
    </section>
  );
}
