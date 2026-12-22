'use client';

import { useEffect, useState } from 'react';
import ThemeToggle from './theme-toggle';
import Star from './star';
import { smoothScrollTo } from '@/lib/scroll';
import { RESUME_URL } from '@/lib/contact';

const LINKS = [
  ['about', 'About'],
  ['experience', 'Experience'],
  ['work', 'Work'],
  ['education', 'Education'],
  ['contact', 'Contact'],
] as const;

export default function Header() {
  const [active, setActive] = useState('');

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    ['top', ...LINKS.map(([id]) => id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) seen.observe(el);
    });
    return () => seen.disconnect();
  }, []);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    smoothScrollTo(id);
  };

  return (
    <>
      <header className="topbar">
        <a href="#top" className="brand" onClick={(e) => go(e, 'top')}>
          <Star size={26} className="brand-star" />
          Ameer Abdulkareem
        </a>
        <div className="topbar-tools">
          <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="textlink">Resume</a>
          <ThemeToggle />
        </div>
      </header>
      <nav className="dock" aria-label="Primary">
        {LINKS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="dock-link" aria-current={active === id ? 'true' : undefined} onClick={(e) => go(e, id)}>
            {label}
          </a>
        ))}
      </nav>
    </>
  );
}
