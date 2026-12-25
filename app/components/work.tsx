'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Link from 'next/link';
import SplitReveal from './split-reveal';
import Words from './words';
import { clamp01, dwell, reducedMotion, scrollToStep } from '@/lib/stage';
import { KIND_LABELS, partSlug, type Project } from '@/lib/portfolio';

gsap.registerPlugin(ScrollTrigger);

const GLAZES = ['gold', 'turquoise', 'cream'];

/** Projects hang one behind another in a tiled passage; scrolling flies through them. */
export default function Work({ projects }: { projects: Project[] }) {
  const section = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const [at, setAt] = useState(0);
  const n = projects.length;

  useEffect(() => {
    if (reducedMotion()) return;
    const fly = (progress: number) => {
      const pos = dwell(progress * (n - 1));
      cards.current.forEach((card, i) => {
        if (!card) return;
        const d = i - pos;
        const side = i % 2 ? 1 : -1;
        const ahead = Math.max(0, d);
        const gone = Math.max(0, -d);
        // slabs with sub-products leave gaps, so the next one waits until the move starts
        const wait = projects[i - 1]?.parts ? 0.7 : 1;
        const shown = d >= 0 ? 1 - clamp01((d - wait) / 0.25) : 1 - clamp01((gone - 0.55) / 0.1);
        // most slabs are out of sight; leave them alone
        if (shown <= 0.01 && card.style.visibility === 'hidden') return;
        card.style.transform = `translate3d(${side * (Math.min(ahead, 1) * 34 + gone * 105)}vw, ${-ahead * 7}vh, ${-ahead * 1150 + gone * 880}px) rotateY(${-side * Math.min(ahead, 1) * 28 + side * gone * 34}deg)`;
        card.style.opacity = `${shown}`;
        card.style.visibility = shown > 0.01 ? 'visible' : 'hidden';
        card.style.zIndex = `${n - i}`;
        if (projects[i].parts) card.style.setProperty('--open', `${clamp01(1 - Math.abs(d) * 2)}`);
        card.dataset.current = `${Math.abs(d) < 0.5}`;
      });
      setAt(Math.round(pos));
    };
    fly(0);
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => fly(self.progress),
      onRefresh: (self) => fly(self.progress),
    });
    return () => st.kill();
  }, [n, projects]);

  const go = (i: number) => {
    if (section.current && !reducedMotion()) scrollToStep(section.current, Math.min(n - 1, Math.max(0, i)), n);
  };

  return (
    <section
      id="work"
      ref={section}
      className="work"
      data-scene="tunnel"
      style={{ '--n': n } as React.CSSProperties}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(at + 1);
        if (e.key === 'ArrowLeft') go(at - 1);
      }}
    >
      <div className="work-stage" data-box>
        <div className="work-title">
          <span className="mark-no" aria-hidden="true">04</span>
          <span className="mark-line" aria-hidden="true" />
          <SplitReveal text="Selected *projects*" />
        </div>
        <div className="fly">
          {projects.map((p, i) => (
            <article key={p.idx} ref={(el) => { cards.current[i] = el; }} className={`fly-card glaze-${GLAZES[i % 3]}`} data-parts={!!p.parts}>
              <div className="fly-main slab">
                <h3><Words by="letter" when="parent" text={p.title} /></h3>
                <p className="fly-desc"><Words when="parent" delay={0.05} text={p.desc} /></p>
                {p.metric && <p className="fly-metric"><strong>{p.metric}</strong> {p.metricLabel}</p>}
                <p className="fly-tags"><Words when="parent" delay={0.1} text={p.tags.join(', ')} /></p>
                <p className="fly-links">
                  <Link className="fly-open" data-cursor="View" href={`/projects/${p.slug}`} aria-label={`${p.title}: full details`}>Full details</Link>
                  {p.links?.map((l) => (
                    <a key={l.href} className="fly-link" href={l.href} target="_blank" rel="noreferrer" aria-label={`${p.title}: ${l.label}`}>{l.label}</a>
                  ))}
                </p>
              </div>
              {p.parts && (
                <ul className="fly-parts">
                  {p.parts.map((part, k) => (
                    <li key={part.name} className="slab" style={{ '--k': k } as React.CSSProperties}>
                      <h4><Link href={`/projects/${p.slug}#${partSlug(part.name)}`}><Words by="letter" when="parent" delay={0.05 + k * 0.04} text={part.name} /></Link></h4>
                      <p><Words when="parent" delay={0.1 + k * 0.04} text={part.desc} /></p>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
        <div className="work-nav" role="group" aria-label="Projects">
          <button type="button" className="work-arrow" aria-label="Previous project" disabled={at === 0} onClick={() => go(at - 1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
          </button>
          <p className="work-count" aria-live="polite"><span className="work-kind">{KIND_LABELS[projects[at].kind]}</span> {at + 1} / {n}</p>
          <button type="button" className="work-arrow" aria-label="Next project" disabled={at === n - 1} onClick={() => go(at + 1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </section>
  );
}
