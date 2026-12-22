import SplitReveal from './split-reveal';
import CountUp from './count-up';
import CvDownloadButton from './cv-download-button';
import { CONTACT_LINKS } from '@/lib/contact';
import { PERSON } from '@/lib/site';
import type { Stat } from '@/lib/portfolio';

const HERO_LINKS = CONTACT_LINKS.filter((l) => l.label !== 'Phone');

export default function Hero({ stats }: { stats: Stat[] }) {
  return (
    <section id="top" className="hero" data-scene="wall">
      <div className="hero-wall" data-box aria-hidden="true" />
      <div className="wrap hero-inner">
        <SplitReveal
          as="h1"
          trigger="mount"
          delay={0.35}
          className="hero-title"
          text="I build the dashboards *governments run on.*"
          label={`${PERSON.name}, ${PERSON.shortTitle}: I build the dashboards governments run on.`}
          prefix={<span className="hero-name" aria-hidden="true">{PERSON.name}, {PERSON.shortTitle}</span>}
        />
        <p className="hero-lead rise" style={{ '--d': '0.9s' } as React.CSSProperties}>
          Front-end specialized full-stack developer. Two years shipping React and Next.js products
          in English and Arabic, from 1.5M-record ministry systems to real-time SaaS chat.
        </p>
        <div className="hero-actions rise" style={{ '--d': '1.05s' } as React.CSSProperties}>
          <a href="#work" className="btn btn-gold" data-magnetic>View work</a>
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
        <dl className="hero-stats rise" style={{ '--d': '1.2s' } as React.CSSProperties}>
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd><CountUp value={s.num} delay={1.2} /></dd>
            </div>
          ))}
        </dl>
        <p className="hero-status rise" style={{ '--d': '1.35s' } as React.CSSProperties}>Available for work in Baghdad, Iraq</p>
      </div>
    </section>
  );
}
