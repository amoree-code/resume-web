import type { FormationName } from './formations';

/** The shape that opens each project page, and the shapes that act out what was built. */
export const PROJECT_SCENES: Record<string, { hero: FormationName; built: FormationName[] }> = {
  'technical-support-system': { hero: 'pulse', built: ['chart', 'solve', 'frame'] },
  riyada: { hero: 'globe', built: ['chart', 'frame'] },
  ocean: { hero: 'medallion', built: ['stack', 'chart', 'mirror'] },
  'dashboard-entrepreneurship': { hero: 'chart', built: ['stack'] },
  'archive-documents': { hero: 'stack', built: ['solve'] },
  'hospital-system': { hero: 'solve', built: ['frame'] },
  'karwatt-taxi': { hero: 'frame', built: ['globe'] },
  'tajer-baghdad': { hero: 'mirror', built: ['medallion'] },
  'epms-dashboard': { hero: 'chart', built: ['frame'] },
  'dynamic-resume-platform': { hero: 'frame', built: ['stack'] },
};
