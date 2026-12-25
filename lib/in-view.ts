import { useEffect, useState, type RefObject } from 'react';

// One observer for the whole page: every animated text asks "am I on screen?" here.
const listeners = new Map<Element, (visible: boolean) => void>();
let observer: IntersectionObserver | undefined;

function watch(el: Element, cb: (visible: boolean) => void) {
  observer ??= new IntersectionObserver((entries) => {
    entries.forEach((e) => listeners.get(e.target)?.(e.isIntersecting));
  });
  listeners.set(el, cb);
  observer.observe(el);
  return () => {
    listeners.delete(el);
    observer?.unobserve(el);
  };
}

/** `once` keeps the answer true after the first time, so text never replays or waits on the way back up. */
export function useInView(ref: RefObject<Element | null>, once = true) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const stop = watch(ref.current, (visible) => {
      setInView(visible);
      if (visible && once) stop();
    });
    return stop;
  }, [ref, once]);
  return inView;
}
