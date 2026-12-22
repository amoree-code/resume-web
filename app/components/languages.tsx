'use client';

import { useEffect, useRef, useState } from 'react';
import SectionMark from './section-mark';
import SplitReveal from './split-reveal';
import Words from './words';
import { reducedMotion } from '@/lib/stage';
import type { SkillGroup } from '@/lib/portfolio';

/** The stack as a tiled planet with the tool names in orbit. Every group is on one screen; pointing at one lights its tools. */
export default function Languages({ skillGroups }: { skillGroups: SkillGroup[] }) {
  const orbit = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const words = skillGroups.flatMap((g, group) => g.items.map((name) => ({ name, group })));

  useEffect(() => {
    const el = orbit.current;
    if (!el) return;
    const items = [...el.children] as HTMLElement[];
    const still = reducedMotion();
    let raf = 0;
    let visible = false;

    const draw = (ms: number) => {
      const r = Math.min(el.clientWidth, el.clientHeight) * (el.clientWidth < 600 ? 0.4 : 0.47);
      const turn = still ? 0.4 : ms * 0.00016;
      const tilt = 0.32;
      items.forEach((word, i) => {
        // even spread over a sphere, so names rarely meet
        const y = 1 - ((i + 0.5) / items.length) * 2;
        const ring = Math.sqrt(1 - y * y);
        const a = i * 2.399963 + turn;
        const x = Math.cos(a) * ring;
        const z0 = Math.sin(a) * ring;
        const yy = y * Math.cos(tilt) - z0 * Math.sin(tilt);
        const z = y * Math.sin(tilt) + z0 * Math.cos(tilt);
        const near = (z + 1) / 2;
        word.style.transform = `translate(-50%,-50%) translate3d(${(x * r * 1.06).toFixed(1)}px,${(yy * r).toFixed(1)}px,0) scale(${(0.62 + near * 0.5).toFixed(3)})`;
        word.style.setProperty('--near', Math.max(0, near * 1.7 - 0.7).toFixed(3));
        word.style.zIndex = `${Math.round(near * 100)}`;
      });
      if (!still && visible) raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="skills" className="skills" data-scene="globe">
      <div className="skills-stage wrap">
        <div className="skills-copy">
          <SectionMark no={2} label="Skills" />
          <SplitReveal className="title" text="The *stack* I build with" />
          <ul className="skills-list" onMouseLeave={() => setPicked(null)}>
            {skillGroups.map((g, i) => (
              <li key={g.label} data-on={picked === i}>
                <button type="button" aria-pressed={picked === i} onMouseEnter={() => setPicked(i)} onFocus={() => setPicked(i)} onClick={() => setPicked(i)}>
                  <span className="skills-label"><Words by="letter" text={g.label} /></span>
                  <span className="skills-items"><Words text={g.items.join(', ')} /></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="skills-box" data-box aria-hidden="true">
          <div ref={orbit} className="orbit-words" data-picked={picked !== null}>
            {words.map((w) => (
              <span key={`${w.group}-${w.name}`} data-on={picked === w.group}>{w.name}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
