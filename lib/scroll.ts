import type Lenis from 'lenis';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export function smoothScrollTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  if (window.__lenis) {
    window.__lenis.scrollTo(target, { duration: 0.7 });
  } else {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
