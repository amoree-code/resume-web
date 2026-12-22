'use client';

import { useRef } from 'react';
import { useInView } from 'framer-motion';

/** Section number, a line that draws itself, and the section's name. The heading below carries the meaning. */
export default function SectionMark({ no, label }: { no: number; label: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { margin: '0px 0px -8% 0px' });
  return (
    <p ref={ref} className="mark" data-in={inView} aria-hidden="true">
      <span className="mark-no">{String(no).padStart(2, '0')}</span>
      <span className="mark-line" />
      <span>{label}</span>
    </p>
  );
}
