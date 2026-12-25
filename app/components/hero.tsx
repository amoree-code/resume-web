import Link from 'next/link';
import HeroTitle from './hero-title';
import Words from './words';
import CountUp from './count-up';
import CvDownloadButton from './cv-download-button';
import { CONTACT_LINKS } from '@/lib/contact';
import type { Stat } from '@/lib/portfolio';

const HERO_LINKS = CONTACT_LINKS.filter((l) => l.label !== 'Phone');

export default function Hero({ stats, summary }: { stats: Stat[]; summary: string }) {
  return (
    <section id="top" className="hero" data-scene="wall">
      <div className="hero-wall" data-box aria-hidden="true" />
      <div className="wrap hero-inner">
        <HeroTitle />
        <p className="hero-lead">
          <Words when="load" delay={0.15} text={summary} />
        </p>
        <div className="hero-actions rise" style={{ '--d': '0.2s' } as React.CSSProperties}>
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
        <dl className="hero-stats rise" style={{ '--d': '0.25s' } as React.CSSProperties}>
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd><CountUp value={s.num} delay={0.25} /></dd>
            </div>
          ))}
        </dl>
        <p className="hero-status rise" style={{ '--d': '0.3s' } as React.CSSProperties}>Available for work in Baghdad, Iraq</p>
      </div>
    </section>
  );
}
