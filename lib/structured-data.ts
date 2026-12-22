import type { PortfolioData, Project } from '@/lib/portfolio';
import { IDS, LAST_UPDATED, PERSON, SITE_DESCRIPTION, SITE_DESCRIPTION_AR, SITE_TITLE, SITE_TITLE_AR, SITE_URL } from '@/lib/site';

// Schema.org graph for the home page: ProfilePage → Person, inside the WebSite.
// Every fact comes from lib/site.ts or data/portfolio.json — nothing here is invented.
export function buildJsonLd(data: PortfolioData, lang: 'en' | 'ar' = 'en') {
  const ar = lang === 'ar';
  const pageUrl = ar ? `${SITE_URL}/ar` : SITE_URL;
  const pageId = ar ? `${pageUrl}#profilepage` : IDS.profilePage;
  const current = data.experience.find((e) => e.dates.includes('Present'));

  const person = {
    '@type': 'Person',
    '@id': IDS.person,
    name: PERSON.name,
    alternateName: PERSON.alternateName,
    jobTitle: PERSON.jobTitle,
    image: `${SITE_URL}/opengraph-image`,
    description: data.summary,
    url: SITE_URL,
    mainEntityOfPage: { '@id': IDS.profilePage },
    email: `mailto:${PERSON.email}`,
    telephone: PERSON.telephone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: PERSON.city,
      addressCountry: PERSON.countryCode,
    },
    hasOccupation: {
      '@type': 'Occupation',
      name: PERSON.shortTitle,
      occupationLocation: { '@type': 'City', name: `${PERSON.city}, ${PERSON.country}` },
      skills: data.skillGroups.flatMap((g) => g.items).join(', '),
    },
    ...(current && {
      worksFor: { '@type': 'Organization', name: current.company },
    }),
    alumniOf: data.education.map((e) => ({ '@type': 'EducationalOrganization', name: e.place })),
    knowsAbout: PERSON.knowsAbout,
    knowsLanguage: data.spokenLanguages.map((l) => l.name),
    sameAs: PERSON.sameAs,
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': IDS.website,
        url: SITE_URL,
        name: PERSON.name,
        alternateName: PERSON.nameAr,
        description: SITE_DESCRIPTION,
        inLanguage: ['en', 'ar'],
        publisher: { '@id': IDS.person },
      },
      {
        '@type': 'ProfilePage',
        '@id': pageId,
        url: pageUrl,
        name: ar ? SITE_TITLE_AR : SITE_TITLE,
        description: ar ? SITE_DESCRIPTION_AR : SITE_DESCRIPTION,
        inLanguage: lang,
        isPartOf: { '@id': IDS.website },
        dateModified: LAST_UPDATED,
        mainEntity: { '@id': IDS.person },
        about: { '@id': IDS.person },
        primaryImageOfPage: `${SITE_URL}/opengraph-image`,
      },
      person,
    ],
  };
}

/** A project page: the work, its author, and the way back home. */
export function buildProjectJsonLd(p: Project) {
  const url = `${SITE_URL}/projects/${p.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CreativeWork', '@id': `${url}#work`, url, name: p.title, description: p.desc, keywords: p.tags.join(', '), creator: { '@id': IDS.person, '@type': 'Person', name: PERSON.name } },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: PERSON.name, item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: p.title, item: url },
        ],
      },
    ],
  };
}

// JSON.stringify does not escape "<"; do it so the payload can never close the <script> tag.
export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
