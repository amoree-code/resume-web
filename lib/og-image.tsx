import { ImageResponse } from 'next/og';
import { PERSON, SITE_URL } from '@/lib/site';
import { starPoints } from '@/lib/star';

// Shared 1200×630 social card for Open Graph and Twitter/X: the glazed wall from the hero,
// drawn flat. Colors are the globals.css tokens in hex for the image renderer.
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_ALT = `${PERSON.name} — ${PERSON.jobTitle}, ${PERSON.city}, ${PERSON.country}`;

const BG = '#06124f';
const FG = '#fbf7ec';
const SOFT = '#c3cff0';
const GOLD = '#f7bb2b';

const PITCH = 70;
const COLS = 6;
const ROWS = 9;

function wall() {
  let tiles = '';
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (c === 0 && r % 3 !== 1) continue;
      const d = (c + r) % 4;
      const e = (((c - r) % 4) + 4) % 4;
      const fill = d === 0 && e === 0 ? GOLD : d === 2 && e === 2 ? '#3fcac6' : d === 2 && e === 0 ? '#fbf1d8' : (c * 3 + r) % 2 ? '#1a4ae0' : '#1238c4';
      tiles += `<polygon points="${starPoints((c + 0.5) * PITCH, (r + 0.5) * PITCH, PITCH * 0.47)}" fill="${fill}"/>`;
    }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${COLS * PITCH}" height="${ROWS * PITCH}">${tiles}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

export function renderOgImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: BG, color: FG }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 780, padding: '70px 0 70px 70px' }}>
          <div style={{ display: 'flex', fontSize: 28, color: SOFT }}>{`${PERSON.city}, ${PERSON.country}`}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'flex', fontSize: 74, fontWeight: 700, lineHeight: 1.05 }}>{PERSON.name}</div>
            <div style={{ display: 'flex', fontSize: 34, color: GOLD }}>{PERSON.jobTitle}</div>
            <div style={{ display: 'flex', fontSize: 28, color: SOFT }}>React, Next.js, TypeScript, Node.js</div>
          </div>
          <div style={{ display: 'flex', fontSize: 26, color: SOFT }}>{SITE_URL.replace('https://', '')}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={wall()} width={COLS * PITCH} height={ROWS * PITCH} />
      </div>
    ),
    OG_SIZE,
  );
}
