'use client';

import { useRef } from 'react';
import { useInView } from 'framer-motion';
import SplitReveal from './split-reveal';
import type { Education as EducationItem, SpokenLanguage } from '@/lib/portfolio';

const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// "Native" climbs the whole stair; otherwise climb to the CEFR level named in the label.
function cefrSteps(level: string) {
  if (/native/i.test(level)) return CEFR.length;
  return CEFR.findIndex((c) => level.includes(c)) + 1;
}

export default function Education({ education, spokenLanguages }: { education: EducationItem[]; spokenLanguages: SpokenLanguage[] }) {
  const grid = useRef<HTMLDivElement>(null);
  const inView = useInView(grid, { margin: '-20% 0px' });

  return (
    <section id="education" className="education wrap" data-scene="medallion">
      <div className="education-copy">
        <SplitReveal className="title" text="Education & *languages*" />
        {education.map((ed) => (
          <div key={ed.title} className="diploma">
            <h3>{ed.title}</h3>
            <p>{ed.place}, {ed.dates}{ed.note && <><br />{ed.note}</>}</p>
          </div>
        ))}
        <div ref={grid} className="stairs-pair" data-in={inView}>
          {spokenLanguages.map((l) => {
            const steps = cefrSteps(l.level);
            return (
              <figure key={l.name}>
                <div className="stairs" role="img" aria-label={`${l.name}: ${l.level}`}>
                  <div className="stairs-turn">
                    {CEFR.map((c, i) => (
                      <span key={c} className="stair" data-on={i < steps} style={{ '--i': i } as React.CSSProperties}>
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
    </section>
  );
}
