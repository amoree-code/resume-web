'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView } from '@/lib/in-view';
import { reducedMotion } from '@/lib/stage';

const ROUNDS = 3;

/** One slot, several words: letters turn over from one word to the next, then rest on the first. */
export default function WordCycle({ words, delay }: { words: string[]; delay: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, false);
  const [turn, setTurn] = useState(-1);

  useEffect(() => {
    if (reducedMotion() || !inView || turn >= words.length * ROUNDS) return;
    const t = setTimeout(() => setTurn(turn + 1), turn < 0 ? delay * 1000 : 2600);
    return () => clearTimeout(t);
  }, [turn, inView, delay, words.length]);

  const at = turn < 0 ? -1 : turn % words.length;
  const before = turn < 1 ? -1 : (turn - 1) % words.length;
  return (
    <span ref={ref} className="cycle gold" aria-hidden="true">
      {words.map((word, i) => (
        <span key={word} data-state={i === at ? 'on' : i === before ? 'past' : 'next'}>
          {[...word].map((ch, j) => <span key={j} className="cycle-ch" style={{ '--w': j } as React.CSSProperties}>{ch}</span>)}
        </span>
      ))}
    </span>
  );
}
