import Link from 'next/link';
import HeroTitle from './hero-title';
import Words from './words';
import CountUp from './count-up';
import CvDownloadButton from './cv-download-button';
import { CONTACT_LINKS } from '@/lib/contact';
import type { Stat } from '@/lib/portfolio';

const HERO_LINKS = CONTACT_LINKS.filter((l) => l.label !== 'Phone');

export default function Hero({ stats }: { stats: Stat[] }) {
  return (
    <section id="top" className="hero" data-scene="wall">
      <div className="hero-wall" data-box aria-hidden="true" />
      <div className="wrap hero-inner">
        <HeroTitle />
        <p className="hero-lead">
          <Words delay={1.1} text="Front-end-focused Full Stack Developer with 2 years of experience in React, Next.js and TypeScript. I build multilingual dashboards and real-time products, designed for scale and made to be easy to use." />
        </p>
        <div className="hero-actions rise" style={{ '--d': '1.5s' } as React.CSSProperties}>
          <Link href="/#work" className="btn btn-gold" data-magnetic>View projects</Link>
          <CvDownloadButton />
          <nav aria-label="Social links" className="hero-social">
            {HERO_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                aria-label={link.label}
                target={link.href.startsWith('http') ? '_blank' : undefined}
                rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                className="social"
                data-magnetic
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={link.iconPath} /></svg>
              </a>
            ))}
          </nav>
        </div>
        <dl className="hero-stats rise" style={{ '--d': '1.7s' } as React.CSSProperties}>
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd><CountUp value={s.num} delay={1.7} /></dd>
            </div>
          ))}
        </dl>
        <p className="hero-status rise" style={{ '--d': '1.9s' } as React.CSSProperties}>Available for work in Baghdad, Iraq</p>
      </div>
    </section>
  );
}
