'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionMark from './section-mark';
import SplitReveal from './split-reveal';
import Words from './words';
import type { Experience as Job } from '@/lib/portfolio';

gsap.registerPlugin(ScrollTrigger);

const GLAZES = ['gold', 'turquoise', 'cream'];

/** Jobs as slabs: each new one lands on the last, which tips back into the distance. */
export default function Experience({ experience }: { experience: Job[] }) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia(list);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const slots = gsap.utils.toArray<HTMLElement>('.job');
      slots.forEach((slot, i) => {
        const slab = slot.querySelector('.job-slab');
        gsap.fromTo(slab,
          { rotateX: 38, y: 90, transformPerspective: 1200, transformOrigin: '50% 100%' },
          { rotateX: 0, y: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: slot, start: 'top 100%', end: 'top 55%', scrub: true } });
        const next = slots[i + 1];
        const stacked = next && window.matchMedia('(min-width: 860px) and (min-height: 640px)').matches;
        if (stacked) {
          gsap.fromTo(slab,
            { rotateX: 0, scale: 1, y: 0 },
            { rotateX: -16, scale: 0.88, y: -24, ease: 'none', immediateRender: false, scrollTrigger: { trigger: next, start: 'top 55%', end: 'top 20%', scrub: true } });
          // the band that stays visible is plain glaze, never half a word
          gsap.fromTo(slab!.children,
            { opacity: 1 },
            { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: next, start: 'top 35%', end: 'top 22%', scrub: true } });
        }
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="experience" className="experience wrap" data-scene="minaret">
      <div className="experience-box" data-box aria-hidden="true" />
      <div className="experience-copy">
        <SectionMark no={3} label="Experience" />
        <SplitReveal className="title" text="Where I've *worked*" />
        <ol ref={list} className="jobs">
          {experience.map((job, i) => (
            <li key={job.company} className="job">
              <article className={`job-slab slab glaze-${GLAZES[i % 3]}`}>
                <h3><Words by="letter" text={job.company} /></h3>
                <p className="job-meta"><Words delay={0.05} text={job.role} /><br /><Words delay={0.08} text={job.dates} /></p>
                <ul>
                  {job.points.map((p) => <li key={p}><Words text={p} /></li>)}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
