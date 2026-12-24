"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const lenis = new Lenis({
      autoRaf: false,
      // short glide: the page answers the wheel at once and rests in under half a second
      lerp: 0.18,
    });

    lenis.on("scroll", ScrollTrigger.update);
    window.__lenis = lenis;

    const update = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      window.__lenis = undefined;
      gsap.ticker.remove(update);
    };
  }, []);

  // a new page starts at its top or at its #section; back and forward keep the browser's place
  const pathname = usePathname();
  const last = useRef(pathname);
  const popped = useRef(false);
  useEffect(() => {
    const onPop = () => { popped.current = true; };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    const lenis = window.__lenis;
    lenis?.resize();
    ScrollTrigger.refresh();
    if (popped.current) {
      popped.current = false;
      return;
    }
    const target = document.getElementById(window.location.hash.slice(1));
    const top = target ? target.getBoundingClientRect().top + window.scrollY : 0;
    if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
    else window.scrollTo(0, top);
  }, [pathname]);

  return null;
}
