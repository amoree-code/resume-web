'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from './theme-toggle';
import Star from './star';
import { smoothScrollTo } from '@/lib/scroll';
import { RESUME_URL } from '@/lib/contact';

const LINKS = [
  ['about', 'Services'],
  ['experience', 'Experience'],
  ['work', 'Projects'],
  ['education', 'Education'],
  ['contact', 'Contact'],
] as const;

export default function Header() {
  const home = usePathname() === '/';
  const [seen, setSeen] = useState('');
  const dock = useRef<HTMLElement>(null);
  const active = home ? seen : 'work';

  useEffect(() => {
    if (!home) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setSeen(e.target.id === 'skills' ? 'about' : e.target.id); }),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    ['top', 'skills', ...LINKS.map(([id]) => id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [home]);

  // one gold pill slides under the active link
  useEffect(() => {
    const bar = dock.current!;
    const place = () => {
      const link = bar.querySelector<HTMLElement>('[aria-current]');
      bar.dataset.lit = `${!!link}`;
      if (!link) return;
      bar.style.setProperty('--x', `${link.offsetLeft}px`);
      bar.style.setProperty('--w', `${link.offsetWidth}px`);
    };
    const ro = new ResizeObserver(place);
    ro.observe(bar);
    place();
    return () => ro.disconnect();
  }, [active]);

  const go = (e: React.MouseEvent, id: string) => {
    if (!home) return; // from a project page the link itself leads home
    e.preventDefault();
    smoothScrollTo(id);
  };

  return (
    <>
      <header className="topbar">
        <Link href="/" className="brand" onClick={(e) => go(e, 'top')}>
          <Star size={26} className="brand-star" />
          Ameer Abdulkareem
        </Link>
        <div className="topbar-tools">
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" data-cursor="Open" className="textlink">Resume</a>
          <ThemeToggle />
        </div>
      </header>
      <nav ref={dock} className="dock" aria-label="Primary">
        <span className="dock-pill" aria-hidden="true" />
        {LINKS.map(([id, label]) => (
          <Link key={id} href={`/#${id}`} className="dock-link" aria-current={active === id ? 'true' : undefined} onClick={(e) => go(e, id)}>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
