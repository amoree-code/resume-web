'use client';

import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from '@/lib/stage';

gsap.registerPlugin(ScrollTrigger);

type Token = { word: string; em: boolean };

// "Selected *work*" → words, with the *starred* run in gold.
function tokenize(text: string): Token[] {
  return text.split('*').flatMap((run, i) =>
    run.split(/\s+/).filter(Boolean).map((word) => ({ word, em: i % 2 === 1 })),
  );
}

/**
 * A heading whose letters turn over in 3D, like tiles being set.
 * `trigger="mount"` is CSS only, so a first-screen heading never waits for scripts.
 */
export default function SplitReveal({
  text, as: Tag = 'h2', className, trigger = 'scroll', delay = 0, prefix, label,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  trigger?: 'scroll' | 'mount';
  delay?: number;
  /** Static content before the animated words, e.g. a name line inside the h1. */
  prefix?: ReactNode;
  /** Accessible name when `prefix` adds words the plain text does not carry. */
  label?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const tokens = tokenize(text);
  const starts = tokens.map((_, i) => tokens.slice(0, i).reduce((n, t) => n + t.word.length, 0));
  const mount = trigger === 'mount';

  useEffect(() => {
    const el = ref.current;
    if (!el || trigger === 'mount' || reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('.flip'),
        { rotateX: -105, yPercent: 45, opacity: 0, transformPerspective: 700, transformOrigin: '50% 100% -0.4em' },
        {
          rotateX: 0, yPercent: 0, opacity: 1, duration: 0.55, delay, ease: 'back.out(1.5)', stagger: 0.01,
          // a finished letter gives its GPU layer back
          clearProps: 'transform,transformOrigin,willChange',
          scrollTrigger: { trigger: el, start: 'top 96%', once: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, [trigger, delay]);

  return (
    <Tag ref={ref as never} className={className} aria-label={label ?? text.replaceAll('*', '')} data-mount={mount || undefined} style={mount ? { '--d': `${delay}s` } as React.CSSProperties : undefined}>
      {prefix}
      {tokens.map((t, i) => (
        <Fragment key={i}>
          <span className={t.em ? 'flip-word gold' : 'flip-word'} aria-hidden="true">
            {[...t.word].map((ch, j) => <span key={j} className="flip" style={mount ? { '--w': starts[i] + j } as React.CSSProperties : undefined}>{ch}</span>)}
          </span>
          {i < tokens.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  );
}
