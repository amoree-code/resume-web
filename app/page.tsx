import type { Metadata } from 'next';
import Header from './components/header';
import Hero from './components/hero';
import About from './components/about';
import Languages from './components/languages';
import Work from './components/work';
import Experience from './components/experience';
import Education from './components/education';
import Contact from './components/contact';
import { getPortfolioData } from '@/lib/portfolio';
import { LANGUAGES } from '@/lib/site';
import { buildJsonLd, serializeJsonLd } from '@/lib/structured-data';

export const metadata: Metadata = { alternates: { canonical: '/', languages: LANGUAGES } };

export default function Home() {
  const data = getPortfolioData();
  const { stats, skillGroups, services, projects, experience, education, spokenLanguages } = data;

  return (
    <div style={{ minHeight: '100svh', overflowX: 'clip' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildJsonLd(data)) }}
      />
      <Header />
      <main id="main">
        <Hero stats={stats} />
        <About services={services} />
        <Languages skillGroups={skillGroups} />
        <Experience experience={experience} />
        <Work projects={projects} />
        <Education education={education} spokenLanguages={spokenLanguages} />
        <Contact />
      </main>
    </div>
  );
}
