import portfolioData from '@/data/portfolio.json';

export type Stat = { num: string; label: string };
export type Service = { title: string; description: string };
export type SkillGroup = { label: string; items: string[] };
export type ProjectLink = { label: string; href: string };
/** a sub-product of a grouped project, e.g. dashboard, SDK, landing page */
export type ProjectPart = { name: string; desc: string; tags: string[]; highlights: string[]; link?: string };
export type Project = {
  idx: string;
  slug: string;
  title: string;
  category: string;
  /** where it was built */
  context: string;
  desc: string;
  tags: string[];
  metric?: string;
  metricLabel?: string;
  links?: ProjectLink[];
  /** what was built; grouped projects list this per part instead */
  highlights?: string[];
  parts?: ProjectPart[];
};
export type Experience = {
  company: string;
  role: string;
  dates: string;
  points: string[];
};

export type Education = { title: string; place: string; dates: string; note?: string };
export type SpokenLanguage = { name: string; level: string };

export type PortfolioData = {
  summary: string;
  education: Education[];
  spokenLanguages: SpokenLanguage[];
  stats: Stat[];
  services: Service[];
  skillGroups: SkillGroup[];
  projects: Project[];
  experience: Experience[];
};

export function getPortfolioData(): PortfolioData {
  return portfolioData as PortfolioData;
}

export const partSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
