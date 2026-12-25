'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionMark from './section-mark';
import SplitReveal from './split-reveal';
import Words from './words';
import { reducedMotion } from '@/lib/stage';
import type { Education as EducationItem, SpokenLanguage } from '@/lib/portfolio';

gsap.registerPlugin(ScrollTrigger);

const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// "Native" climbs the whole stair; otherwise climb to the CEFR level named in the label.
function cefrSteps(level: string) {
  if (/native/i.test(level)) return CEFR.length;
  return CEFR.findIndex((c) => level.includes(c)) + 1;
}

export default function Education({ education, spokenLanguages }: { education: EducationItem[]; spokenLanguages: SpokenLanguage[] }) {
  const section = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [climb, setClimb] = useState(0);

  // the stairs are climbed by scrolling, one level at a time
  useEffect(() => {
    if (reducedMotion()) return;
    const mm = gsap.matchMedia();
    const run = (vars: ScrollTrigger.Vars) => {
      const set = (st: ScrollTrigger) => setClimb(Math.ceil(st.progress * 1.25 * CEFR.length));
      ScrollTrigger.create({ ...vars, onUpdate: set, onRefresh: set });
    };
    mm.add('(min-width: 860px) and (min-height: 800px)', () => run({ trigger: section.current, start: 'top 30%', end: 'bottom bottom' }));
    mm.add('(max-width: 859px), (max-height: 799px)', () => run({ trigger: grid.current, start: 'top 85%', end: 'top 35%' }));
    return () => mm.revert();
  }, []);

  return (
    <section id="education" ref={section} className="education" data-scene="medallion">
      <div className="education-stage wrap">
      <div className="education-copy">
        <SectionMark no={5} label="Education" />
        <SplitReveal className="title" text="Education & *languages*" />
        {education.map((ed) => (
          <div key={ed.title} className="diploma">
            <h3><Words by="letter" text={ed.title} /></h3>
            <p><Words delay={0.05} text={`${ed.place}, ${ed.dates}`} />{ed.note && <><br /><Words delay={0.08} text={ed.note} /></>}</p>
          </div>
        ))}
        <div ref={grid} className="stairs-pair">
          {spokenLanguages.map((l) => {
            const steps = cefrSteps(l.level);
            return (
              <figure key={l.name}>
                <div className="stairs" role="img" aria-label={`${l.name}: ${l.level}`}>
                  <div className="stairs-turn">
                    {CEFR.map((c, i) => (
                      <span key={c} className="stair" data-up={i < climb} data-on={i < steps} style={{ '--i': i } as React.CSSProperties}>
                        <i /><i /><i>{c}</i>
                      </span>
                    ))}
                  </div>
                </div>
                <figcaption><strong>{l.name}</strong> {l.level}</figcaption>
              </figure>
            );
          })}
        </div>
      </div>
      <div className="education-box" data-box aria-hidden="true" />
      </div>
    </section>
  );
}
