'use client';

import { memo, useRef } from 'react';
import { useInView } from '@/lib/in-view';

/**
 * Text that sets itself: word by word, or letter by letter.
 * `when="load"` plays at once and needs no script: use it on the first screen.
 * `when="view"` plays as it scrolls in; `when="parent"` waits for a [data-on] or [data-current] ancestor.
 * All movement is CSS (`.words` in globals.css), so nothing else may animate these spans.
 */
function Words({ text, by = 'word', when = 'view', delay = 0 }: {
  text: string;
  by?: 'word' | 'letter';
  when?: 'load' | 'view' | 'parent';
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const words = text.split(' ');
  // letters keep counting across words
  const starts = words.map((_, i) => words.slice(0, i).join('').length);

  return (
    <span ref={ref} className="words" data-by={by} data-in={when === 'load' ? true : when === 'view' ? inView : undefined} style={{ '--d': `${delay}s` } as React.CSSProperties}>
      {words.map((word, i) => (
        <span key={i}>
          {by === 'word' ? (
            <span className="w" style={{ '--w': i } as React.CSSProperties}>{word}</span>
          ) : (
            <span className="flip-word">
              {[...word].map((ch, j) => <span key={j} className="w" style={{ '--w': starts[i] + j } as React.CSSProperties}>{ch}</span>)}
            </span>
          )}
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </span>
  );
}

// sections re-render on every scroll step; their text does not change
export default memo(Words);
