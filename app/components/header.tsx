'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from './theme-toggle';
import Star from './star';
import { smoothScrollTo } from '@/lib/scroll';
import { RESUME_URL } from '@/lib/contact';

export default function Header() {
  const home = usePathname() === '/';

  const toTop = (e: React.MouseEvent) => {
    if (!home) return; // from a project page the link itself leads home
    e.preventDefault();
    smoothScrollTo('top');
  };

  return (
    <header className="topbar">
      <Link href="/" className="brand" onClick={toTop}>
        <Star size={26} className="brand-star" />
        Ameer Abdulkareem
      </Link>
      <div className="topbar-tools">
        <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" data-cursor="Open" className="textlink">Resume</a>
        <ThemeToggle />
      </div>
    </header>
  );
}
