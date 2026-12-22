<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->


## Purpose

Personal portfolio/resume site for Ameer Abdulkareem Jabbar Lami (front-end developer), built on Next.js 16 (App Router).

## Commands

- dev: `npm run dev` (Turbopack, http://localhost:3000)
- build: `npm run build`
- start: `npm run start`
- lint: `npm run lint`
- No test suite configured.

## Architecture

- Entry point: `app/page.tsx` — composes all page sections in order: Header, Hero, About, Languages (skills), Experience, Work, Education, Contact.
- `app/projects/[slug]/page.tsx` — one static page per project, from the `slug`, `links`, `highlights` and `parts` in the data file. Its tile shapes are in `lib/project-scenes.ts`; add an entry there for every new project.
- The page is English only. Arabic (name, description, search terms) lives in `lib/site.ts` and goes only into metadata, JSON-LD and llms.txt.
- `app/components/cursor.tsx` — the star cursor. Mouse only, off with reduced motion. `data-cursor="Word"` on a link shows that word beside it.
- Project order is fixed by `kind`: groups, then dashboards, then landing pages. The paper resume (`resume-peper`) uses the same names and order.
- `app/layout.tsx` — root shell: loads Merienda font, mounts global `SmoothScroll`, `Cursor`, and background `ParticleField` (three.js), sets SEO metadata/OpenGraph.
- `data/portfolio.json` — single source of truth for content (stats, skillGroups, projects, experience). Edit this to change resume content, not the components.
- `lib/portfolio.ts` — typed accessor (`getPortfolioData`) over `data/portfolio.json`; types (`Stat`, `Project`, `Experience`, etc.) defined here.
- `app/api/portfolio/route.ts` — GET endpoint exposing the same JSON, `revalidate = 3600`.
- `app/components/` — one file per page section (`hero.tsx`, `about.tsx`, `languages.tsx`, `experience.tsx`, `work.tsx`, `education.tsx`, `contact.tsx`) plus the tile canvas (`scene-3d.tsx`, loaded by `scene-3d-lazy.tsx`). Shapes and scroll maths are in `lib/formations.ts`, `lib/tile-field.ts`, `lib/stage.ts`; rules in `DESIGN.md`.
- 3D/animation stack: `three` + `@react-three/fiber` + `@react-three/drei` for WebGL scenes, `gsap`/`framer-motion`/`lenis` for scroll and motion effects.

## Conventions

- Content changes go in `data/portfolio.json`; components stay presentational.
- Heavy 3D scenes are split into a lazy-loaded wrapper (see `cube-scene-lazy.tsx`) to keep initial bundle light.

## Gotchas

- **This is not the Next.js you know**: breaking changes vs. training data. Before writing Next.js code, read the matching guide under `node_modules/next/dist/docs/` (`01-app`, `02-pages`, `03-architecture`) and heed deprecation notices. Installed version: Next 16.2.10 / React 19.2.4.
