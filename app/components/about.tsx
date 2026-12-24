'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitReveal from './split-reveal';
import SectionMark from './section-mark';
import Star from './star';
import Words from './words';
import { dwell, reducedMotion, scrollToStep } from '@/lib/stage';
import type { Service } from '@/lib/portfolio';

gsap.registerPlugin(ScrollTrigger);

const GLAZES = ['gold', 'turquoise', 'cream', 'cobalt'];

/** Services on a four-sided drum that keeps turning; the tiles behind it act each one out. */
export default function About({ services }: { services: Service[] }) {
  const section = useRef<HTMLElement>(null);
  const drum = useRef<HTMLDivElement>(null);
  const [face, setFace] = useState(0);
  const n = services.length;

  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (st) => {
          const at = dwell(st.progress * (n - 1));
          drum.current?.style.setProperty('--turn', `${at * 90}deg`);
          setFace(Math.round(at));
        },
      });
    }, section);
    return () => ctx.revert();
  }, [n]);

  return (
    <section id="about" ref={section} className="about" data-scene="chart pulse solve mirror frame stack" style={{ '--n': n } as React.CSSProperties}>
      <div className="about-stage wrap">
        <div className="about-copy">
          <div>
            <SectionMark no={1} label="Services" />
            <SplitReveal className="title" text="What I *do*" />
          </div>
          <div className="drum">
            <div ref={drum} className="drum-turn">
              {services.map((s, i) => (
                <article key={s.title} data-on={face === i} data-near={Math.abs(face - i) < 2} className={`drum-face glaze-${GLAZES[i % 4]}`} style={{ '--i': i } as React.CSSProperties}>
                  <h3><Words by="letter" when="parent" text={s.title} /></h3>
                  <p><Words when="parent" delay={0.05} text={s.description} /></p>
                </article>
              ))}
            </div>
          </div>
          <div className="steps" role="group" aria-label="Services">
            {services.map((s, i) => (
              <button key={s.title} type="button" aria-label={s.title} aria-current={face === i ? 'true' : undefined} onClick={() => section.current && scrollToStep(section.current, i, n)}>
                <Star size={22} />
              </button>
            ))}
          </div>
        </div>
        <div className="about-box" data-box aria-hidden="true" />
      </div>
    </section>
  );
}
