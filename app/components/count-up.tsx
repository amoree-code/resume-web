"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useInView } from "@/lib/in-view";
import { reducedMotion } from "@/lib/stage";

// Counts the numeric part of a stat like "1.5M+" up from zero once it scrolls into view.
export default function CountUp({ value, delay = 0 }: { value: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);

  useEffect(() => {
    const el = ref.current;
    const match = value.match(/^([^\d]*)([\d.]+)(.*)$/);
    if (!el || !match || !inView || reducedMotion()) return;
    const [, prefix, num, suffix] = match;
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    // start from zero right away so the final value never shows before the count
    el.textContent = `${prefix}${(0).toFixed(decimals)}${suffix}`;
    const count = { v: 0 };
    const tween = gsap.to(count, {
      v: parseFloat(num),
      duration: 0.8,
      delay,
      ease: "expo.out",
      onUpdate: () => {
        el.textContent = `${prefix}${count.v.toFixed(decimals)}${suffix}`;
      },
    });
    return () => { tween.kill(); };
  }, [inView, value, delay]);

  return <span ref={ref}>{value}</span>;
}
