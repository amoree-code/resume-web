import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CountUp from '@/app/components/count-up';
import Header from '@/app/components/header';
import ProjectParts from '@/app/components/project-parts';
import ScrollText from '@/app/components/scroll-text';
import SectionMark from '@/app/components/section-mark';
import SplitReveal from '@/app/components/split-reveal';
import Words from '@/app/components/words';
import { getPortfolioData } from '@/lib/portfolio';
import { PROJECT_SCENES } from '@/lib/project-scenes';
import { PERSON, SITE_URL } from '@/lib/site';
import { buildProjectJsonLd, serializeJsonLd } from '@/lib/structured-data';

const { projects } = getPortfolioData();

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.title} | ${PERSON.name}`;
  const keywords = [p.title, ...p.tags, PERSON.name, PERSON.nameAr];
  const url = `/projects/${slug}`;
  const images = [`${SITE_URL}/opengraph-image`];
  return {
    title,
    description: p.desc,
    keywords,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title, description: p.desc, siteName: PERSON.name, locale: 'en_US', images },
    twitter: { card: 'summary_large_image', title, description: p.desc, images },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const scene = PROJECT_SCENES[slug];

  return (
    <div style={{ minHeight: '100svh', overflowX: 'clip' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildProjectJsonLd(p)) }} />
      <Header />
      <main id="main">
        <section id="top" className="pj-hero" data-scene={scene.hero}>
          <div className="wrap pj-hero-stage">
            <div className="pj-hero-copy">
              <Link href="/#work" className="textlink">All projects</Link>
              <SplitReveal as="h1" trigger="mount" delay={0.05} className="pj-title" text={p.title} />
              <p className="pj-context"><Words when="load" delay={0.12} text={`${p.context}, project ${index + 1} of ${projects.length}`} /></p>
              <p className="pj-desc"><Words when="load" delay={0.18} text={p.desc} /></p>
              {p.metric && <p className="fly-metric"><strong><CountUp value={p.metric} delay={0.25} /></strong> <Words when="load" delay={0.25} text={p.metricLabel!} /></p>}
              {p.links && (
                <div className="hero-actions">
                  {p.links.map((l, i) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={`btn ${i ? 'btn-turquoise' : 'btn-gold'}`} data-magnetic>{l.label}</a>
                  ))}
                </div>
              )}
            </div>
            <div className="pj-box" data-box aria-hidden="true" />
          </div>
        </section>

        {p.parts ? (
          <ProjectParts title={p.title} parts={p.parts} shapes={scene.built} />
        ) : (
          <section className="built wrap" data-scene={scene.built[0]}>
            <div>
              <SectionMark no={1} label="Details" />
              <SplitReveal className="title" text="What I *built*" />
              <ol className="built-lines">
                {p.highlights!.map((h) => <li key={h}><ScrollText text={h} /></li>)}
              </ol>
            </div>
            <div className="built-box" data-box aria-hidden="true" />
          </section>
        )}

        <section className="pj-end wrap" data-scene="medallion">
          <div>
            <SectionMark no={2} label="Technology" />
            <SplitReveal className="title" text="Built *with*" />
            <ul className="pj-tags">
              {p.tags.map((t) => <li key={t}><Words by="letter" text={t} /></li>)}
            </ul>
            <SectionMark no={3} label="Next project" />
            <Link href={`/projects/${next.slug}`} className="pj-next" aria-label={`Next project: ${next.title}`}>
              <Words by="letter" text={next.title} />
              <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
            </Link>
          </div>
          <div className="pj-box" data-box aria-hidden="true" />
        </section>
      </main>
    </div>
  );
}
