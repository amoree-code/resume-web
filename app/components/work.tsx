"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import SplitReveal from "./split-reveal";
import type { Project } from "@/lib/portfolio";
import { RESUME_URL } from "@/lib/contact";

// Fewest slots around the ring: with fewer cards they sit on an arc and do not wrap.
const MIN_SLOTS = 8;
const DRAG_STEP = 90;

export default function Work({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState("All");
  // unbounded on purpose, so the ring keeps turning the same way past the last card
  const [turn, setTurn] = useState(0);
  const drag = useRef<number | null>(null);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects]
  );
  const visible = category === "All" ? projects : projects.filter((p) => p.category === category);

  const count = visible.length;
  const wraps = count >= MIN_SLOTS;
  const step = 360 / Math.max(count, MIN_SLOTS);
  const active = ((turn % count) + count) % count;

  const go = (by: number) =>
    setTurn((t) => (wraps ? t + by : Math.min(count - 1, Math.max(0, t + by))));
  // shortest way round to card i
  const goTo = (i: number) => {
    let by = i - active;
    if (wraps && Math.abs(by) > count / 2) by -= Math.sign(by) * count;
    go(by);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  };
  const onMove = (e: PointerEvent) => {
    if (drag.current === null) return;
    const dx = e.clientX - drag.current;
    if (Math.abs(dx) < DRAG_STEP) return;
    drag.current = e.clientX;
    go(dx < 0 ? 1 : -1);
  };
  const endDrag = () => {
    drag.current = null;
  };

  return (
    <section id="work" className="container section">
      <div className="section-head">
        <div>
          <p className="eyebrow" style={{ margin: "0 0 12px" }}>03 — Selected work</p>
          <SplitReveal className="section-title" text="Real scale, *real users.*" />
        </div>
        <div className="work-filters" role="group" aria-label="Filter projects">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => {
                setCategory(cat);
                setTurn(0);
              }}
              className="work-filter"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div
        className="orbit"
        role="group"
        aria-roledescription="carousel"
        aria-label="Projects"
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={(e) => {
          drag.current = e.clientX;
        }}
        onPointerMove={onMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
      >
        <div
          className="orbit-spin"
          style={{ transform: `translateZ(calc(var(--orbit-r) * -1)) rotateY(${-turn * step}deg)` }}
        >
          {visible.map((p, i) => (
            <article
              key={p.idx}
              className="orbit-card"
              data-front={i === active}
              style={{ transform: `rotateY(${i * step}deg) translateZ(var(--orbit-r))` }}
              onClick={() => i !== active && goTo(i)}
              onFocus={() => i !== active && goTo(i)}
            >
              <div className="work-card-top">
                <span className="work-chip mono">{p.category}</span>
                <span className="mono work-idx">{p.idx}</span>
              </div>
              {p.metric && (
                <div className="work-metric">
                  {p.metric}
                  <span className="mono">{p.metricLabel}</span>
                </div>
              )}
              <h3 className="work-title">{p.title}</h3>
              <p className="work-desc">{p.desc}</p>
              {p.parts && (
                <ul className="orbit-parts">
                  {p.parts.map((part) => (
                    <li key={part.name}>
                      <strong>{part.name}</strong>
                      <span>{part.desc}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="work-foot">
                {p.tags.map((tag) => (
                  <span key={tag} className="work-tag mono">
                    {tag}
                  </span>
                ))}
                {p.link && (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="work-link"
                    aria-label={`Visit ${p.title} live`}
                  >
                    Visit live <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="orbit-nav">
        <button type="button" className="btn btn-ghost" onClick={() => go(-1)} aria-label="Previous project">←</button>
        <span className="mono" aria-live="polite">
          {active + 1} / {count} · {visible[active].title}
        </span>
        <button type="button" className="btn btn-ghost" onClick={() => go(1)} aria-label="Next project">→</button>
      </div>

      <div style={{ textAlign: "center", marginTop: 36 }}>
        <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
          Full project history in the resume →
        </a>
      </div>
    </section>
  );
}
