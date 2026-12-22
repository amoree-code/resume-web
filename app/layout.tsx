import type { Metadata, Viewport } from 'next';
import { Rakkas, Readex_Pro } from 'next/font/google';
import SmoothScroll from './components/smooth-scroll';
import Scene3D from './components/scene-3d-lazy';
import Magnetic from './components/magnetic';
import Cursor from './components/cursor';
import { PERSON, SEARCH_TERMS, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '@/lib/site';
import './globals.css';

// Both faces carry Latin and Arabic, so an Arabic version needs no second pairing.
const rakkas = Rakkas({
  variable: '--font-rakkas',
  weight: '400',
  subsets: ['latin'],
});

const readex = Readex_Pro({
  variable: '--font-readex',
  subsets: ['latin'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a1a5c',
};

// Search-console ownership tokens come from the environment (set in Vercel), never the repo.
const verification: Metadata['verification'] = {
  google: process.env.GOOGLE_SITE_VERIFICATION,
  other: process.env.BING_SITE_VERIFICATION
    ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION }
    : undefined,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: SEARCH_TERMS,
  applicationName: PERSON.name,
  authors: [{ name: PERSON.name, url: SITE_URL }],
  creator: PERSON.name,
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'profile',
    url: '/',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: PERSON.name,
    locale: 'en_US',
    alternateLocale: 'ar_IQ',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  verification,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${rakkas.variable} ${readex.variable}`}
    >
      <head>
        {/* before first paint: mark JS on (for entrance guards) and apply the saved / system theme */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js');try{var t=localStorage.getItem('portfolio-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-full">
        <SmoothScroll />
        <Magnetic />
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: -1,
            pointerEvents: 'none',
          }}
        >
          <Scene3D />
        </div>
        {children}
        <Cursor />
      </body>
    </html>
  );
}
