import { starPoints } from '@/lib/star';

const POINTS = starPoints(50, 50, 50);

// The eight-point star every shape on the site is built from.
export default function Star({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <polygon points={POINTS} fill="currentColor" />
    </svg>
  );
}
