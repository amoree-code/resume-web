import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/app/components/header';
import ScrollText from '@/app/components/scroll-text';
import SectionMark from '@/app/components/section-mark';
import Words from '@/app/components/words';
import { JOBS_AR, KIND_LABELS_AR, PROJECTS_AR, SERVICES_AR, SKILLS_AR } from '@/data/portfolio.ar';
import { CONTACT_LINKS, RESUME_URL } from '@/lib/contact';
import { getPortfolioData, type ProjectKind } from '@/lib/portfolio';
import { LANGUAGES, PERSON, SITE_DESCRIPTION_AR, SITE_TITLE_AR, SITE_URL } from '@/lib/site';
import { buildJsonLd, serializeJsonLd } from '@/lib/structured-data';

const images = [`${SITE_URL}/opengraph-image`];

export const metadata: Metadata = {
  title: SITE_TITLE_AR,
  description: SITE_DESCRIPTION_AR,
  alternates: { canonical: '/ar', languages: LANGUAGES },
  openGraph: { type: 'profile', url: '/ar', title: SITE_TITLE_AR, description: SITE_DESCRIPTION_AR, siteName: PERSON.nameAr, locale: 'ar_IQ', alternateLocale: 'en_US', images },
  twitter: { card: 'summary_large_image', title: SITE_TITLE_AR, description: SITE_DESCRIPTION_AR, images },
};

const GLAZES = ['gold', 'turquoise', 'cream'];
const KINDS: ProjectKind[] = ['group', 'dashboard', 'landing'];
const email = CONTACT_LINKS.find((l) => l.label === 'Email')!.href;

/** The Arabic home: the same facts in one calm right-to-left page. Text moves by the word, because Arabic letters join. */
export default function ArabicHome() {
  const data = getPortfolioData();

  return (
    <div lang="ar" dir="rtl" className="ar" style={{ minHeight: '100svh', overflowX: 'clip' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildJsonLd(data, 'ar')) }} />
      <Header />
      <main id="main">
        <section id="top" className="pj-hero" data-scene="medallion">
          <div className="wrap pj-hero-stage">
            <div>
              <h1 className="pj-title"><Words delay={0.2} text={PERSON.nameAr} /></h1>
              <p className="pj-context"><Words delay={0.6} text="مطور ويب متكامل متخصص في الواجهات الأمامية، بغداد، العراق" /></p>
              <p className="pj-desc"><Words delay={0.8} text="خبرة سنتين في React وNext.js وTypeScript. أبني لوحات تحكم للجهات الحكومية والشركات، وأنظمة محادثة فورية، بواجهات عربية وإنجليزية وكردية." /></p>
              <div className="hero-actions">
                <Link href="/ar#work" className="btn btn-gold" data-magnetic>شاهد المشاريع</Link>
                <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn btn-turquoise" data-magnetic>السيرة الذاتية</a>
              </div>
            </div>
            <div className="pj-box" data-box aria-hidden="true" />
          </div>
        </section>

        <section id="about" className="built wrap" data-scene="chart">
          <div>
            <SectionMark no={1} label="الخدمات" />
            <h2 className="title"><Words text="ماذا أقدم" /></h2>
            <ol className="built-lines">
              {SERVICES_AR.map((s) => <li key={s.title}><h3><ScrollText text={s.title} /></h3><p><Words text={s.text} /></p></li>)}
            </ol>
          </div>
          <div className="built-box" data-box aria-hidden="true" />
        </section>

        <section id="experience" className="built wrap" data-scene="minaret">
          <div>
            <SectionMark no={2} label="الخبرة" />
            <h2 className="title"><Words text="أين عملت" /></h2>
            <ol className="ar-jobs">
              {data.experience.map((job, i) => (
                <li key={job.company} className={`job-slab slab glaze-${GLAZES[i % 3]}`}>
                  <h3><bdi dir="ltr">{job.company}</bdi></h3>
                  <p className="job-meta">مطور واجهات أمامية، {JOBS_AR[job.company].dates}</p>
                  <ul>{JOBS_AR[job.company].points.map((p) => <li key={p}><Words text={p} /></li>)}</ul>
                </li>
              ))}
            </ol>
          </div>
          <div className="built-box" data-box aria-hidden="true" />
        </section>

        <section id="work" className="ar-section wrap">
          <SectionMark no={3} label="المشاريع" />
          <h2 className="title"><Words text="مشاريع مختارة" /></h2>
          {KINDS.map((kind) => (
            <div key={kind}>
              <h3 className="ar-kind"><Words text={KIND_LABELS_AR[kind]} /></h3>
              <ul className="ar-grid">
                {data.projects.filter((p) => p.kind === kind).map((p, i) => {
                  const t = PROJECTS_AR[p.slug];
                  return (
                    <li key={p.slug} className={`slab glaze-${GLAZES[i % 3]}`}>
                      <h4><Words text={t.title} /></h4>
                      <p><Words text={t.text} /></p>
                      {t.parts && <p><strong>{t.parts}</strong></p>}
                      <p className="fly-links">
                        <Link className="fly-open" href={`/projects/${p.slug}`} hrefLang="en" aria-label={`${t.title}: التفاصيل بالإنجليزية`}>التفاصيل</Link>
                        {p.links?.[0] && <a className="fly-link" href={p.links[0].href} target="_blank" rel="noreferrer" aria-label={`${t.title}: ${p.links[0].label.includes('code') ? 'الشيفرة' : 'زيارة الموقع'}`}>{p.links[0].label.includes('code') ? 'الشيفرة' : 'زيارة الموقع'}</a>}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>

        <section id="education" className="built wrap" data-scene="globe">
          <div>
            <SectionMark no={4} label="المهارات والتعليم" />
            <h2 className="title"><Words text="الأدوات التي أعمل بها" /></h2>
            <dl className="ar-skills">
              {data.skillGroups.map((g) => (
                <div key={g.label}><dt>{SKILLS_AR[g.label]}</dt><dd><bdi dir="ltr">{g.items.join(', ')}</bdi></dd></div>
              ))}
              <div><dt>التعليم</dt><dd>شهادة الإعدادية، مدرسة القدس، 2026، مسار تكنولوجيا الإعلام</dd></div>
              <div><dt>اللغات</dt><dd>العربية (اللغة الأم)، الإنجليزية (متوسط، B1)</dd></div>
            </dl>
          </div>
          <div className="built-box" data-box aria-hidden="true" />
        </section>

        <section id="contact" className="contact" data-scene="gate">
          <div className="contact-gate" data-box>
            <div className="contact-opening">
              <SectionMark no={5} label="تواصل" />
              <h2 className="title"><Words text="لنعمل معاً" /></h2>
              <p><Words text="متاح لوظائف الواجهات الأمامية والتطوير المتكامل، عن بعد أو في الموقع." /></p>
              <a href={email} className="btn btn-gold contact-email" data-magnetic dir="ltr">{email.replace('mailto:', '')}</a>
              <nav aria-label="روابط التواصل" className="contact-links" dir="ltr">
                {CONTACT_LINKS.filter((l) => l.href.startsWith('http')).map((l) => <a key={l.label} className="textlink" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
                <a className="textlink" href="https://wa.me/9647777665783" target="_blank" rel="noreferrer">WhatsApp</a>
              </nav>
              <p className="contact-sign">© 2026 {PERSON.nameAr}، <bdi lang="en">{PERSON.name}</bdi></p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
