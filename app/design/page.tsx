import type { Metadata } from 'next';
import Link from 'next/link';
import ThemeToggle from '../components/theme-toggle';
import Star from '../components/star';
import { getPortfolioData } from '@/lib/portfolio';

export const metadata: Metadata = {
  title: 'Design system — Ameer Abdulkareem Jabbar Lami',
  description: 'Color, type, motion and components behind the portfolio.',
  robots: { index: false, follow: false },
  // own canonical, so the noindex page never claims to be a copy of the home page
  alternates: { canonical: '/design' },
};

const COLORS = [
  ['--ground', 'Page: night lapis or pale morning'],
  ['--text', 'Headings and body'],
  ['--soft', 'Secondary text'],
  ['--mark', 'Accent words, focus, current step'],
  ['--gold', 'Glaze: main action, first slab'],
  ['--turquoise', 'Glaze: second action, second slab'],
  ['--cream', 'Glaze: third slab, sub-products'],
  ['--ink', 'Lapis ink on every glaze'],
];

const SHAPES = [
  ['wall', 'Hero'], ['chart', 'Dashboards'], ['pulse', 'Real-time'], ['mirror', 'Arabic-first'], ['stack', 'Full stack'],
  ['globe', 'Skills'], ['minaret', 'Experience'], ['tunnel', 'Work'], ['medallion', 'Education'], ['gate', 'Contact'],
];

export default function DesignPage() {
  const [sample] = getPortfolioData().projects;
  return (
    <main className="wrap design">
      <header>
        <Link href="/" className="textlink">Back to portfolio</Link>
        <ThemeToggle />
      </header>
      <h1 className="title">Glazed brick on <span className="gold">lapis</span></h1>
      <p>The parts behind this portfolio. Source of truth: <code>app/globals.css</code>, <code>lib/formations.ts</code> and <code>DESIGN.md</code>.</p>

      <h2>Color</h2>
      <div className="design-grid">
        {COLORS.map(([token, use]) => (
          <div key={token}>
            <div className="design-swatch" style={{ background: `var(${token})` }} />
            <strong>{token}</strong>
            <p>{use}</p>
          </div>
        ))}
      </div>

      <h2>Type</h2>
      <p className="title">Rakkas speaks</p>
      <p>Readex Pro explains. Both faces carry Latin and Arabic.</p>

      <h2>One swarm, ten shapes</h2>
      <ul className="design-grid">
        {SHAPES.map(([name, where]) => (
          <li key={name}><Star size={28} className="gold" /> <strong>{name}</strong><p>{where}</p></li>
        ))}
      </ul>

      <h2>Components</h2>
      <div className="hero-actions">
        <span className="btn btn-gold">View work</span>
        <span className="btn btn-turquoise">Download CV</span>
      </div>
      <article className="slab glaze-gold fly-main design-sample">
        <h3>{sample.title}</h3>
        <p className="fly-desc">{sample.desc}</p>
        <p className="fly-metric"><strong>{sample.metric}</strong> {sample.metricLabel}</p>
      </article>
    </main>
  );
}
