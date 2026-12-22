// Single source of truth for the site's identity: metadata, JSON-LD, sitemap,
// robots and llms.txt all read from here so the name and links never drift apart.

export const SITE_URL = 'https://cv-ameer.vercel.app';

// Bump when the page content changes — drives sitemap <lastmod> and ProfilePage dateModified.
export const LAST_UPDATED = '2026-12-22';

// Verified profiles only.
export const PROFILES = {
  github: 'https://github.com/amoree-code',
  linkedin: 'https://www.linkedin.com/in/ameer-abdulkareem',
} as const;

export const PERSON = {
  name: 'Ameer Abdulkareem Jabbar Lami',
  nameAr: 'أمير عبدالكريم جبار لامي',
  nameArShort: 'أمير عبدالكريم',
  // The same name shortened, and in Arabic with and without the hamza and the space.
  alternateName: [
    'Ameer Abdulkareem',
    'Ameer Abdulkareem Lami',
    'Ameer Jabbar Lami',
    'Ameer Lami',
    'أمير عبدالكريم جبار لامي',
    'أمير عبد الكريم جبار لامي',
    'امير عبدالكريم جبار لامي',
    'أمير عبدالكريم',
    'امير عبد الكريم',
  ],
  jobTitle: 'Front-End Specialized Full-Stack Developer',
  shortTitle: 'Full-Stack Developer',
  city: 'Baghdad',
  country: 'Iraq',
  countryCode: 'IQ',
  email: 'ameer.abdulkareem.lami@gmail.com',
  telephone: '+9647777665783',
  sameAs: Object.values(PROFILES),
  knowsAbout: [
    'Front-end engineering',
    'Full-stack web development',
    'React',
    'Next.js',
    'TypeScript',
    'JavaScript',
    'Vue.js',
    'Node.js',
    'NestJS',
    'PostgreSQL',
    'Tailwind CSS',
    'shadcn/ui',
    'WebSocket',
    'Real-time web applications',
    'Enterprise dashboards',
    'Role-based access control',
    'Government digital platforms',
    'SaaS applications',
    'Arabic RTL interfaces',
    'Internationalization (i18n)',
  ],
} as const;

// The page is in English; Arabic appears only here, so a search in either language finds the same page.
export const SITE_TITLE = `${PERSON.name} (${PERSON.nameArShort}) | ${PERSON.shortTitle}`;
export const SITE_DESCRIPTION_EN =
  'Ameer Abdulkareem Jabbar Lami, front-end specialized full-stack developer in Baghdad, Iraq: React, Next.js and TypeScript.';
export const SITE_DESCRIPTION_AR = 'أمير عبدالكريم جبار لامي، مطور ويب متكامل في بغداد، العراق.';
export const SITE_DESCRIPTION = `${SITE_DESCRIPTION_EN} ${SITE_DESCRIPTION_AR}`;
export const SEARCH_TERMS = [
  PERSON.name,
  ...PERSON.alternateName,
  'full-stack developer Baghdad',
  'front-end developer Iraq',
  'React developer Iraq',
  'Next.js developer Baghdad',
  'مطور ويب بغداد',
  'مبرمج مواقع العراق',
  'مطور واجهات أمامية',
];

export const IDS = {
  person: `${SITE_URL}/#person`,
  website: `${SITE_URL}/#website`,
  profilePage: `${SITE_URL}/#profilepage`,
} as const;
