import type { Metadata } from 'next';
import MobileNav from '@/components/MobileNav';
import ConsentPreferences from '@/components/ConsentPreferences';
import ConsentSettingsButton from '@/components/ConsentSettingsButton';
import WebMCPBootstrap from '@/components/WebMCPBootstrap';
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister';
import { HOME_DESCRIPTION, HOME_TITLE, SITE_NAME, SITE_URL } from '@/lib/seo';
import localFont from 'next/font/local';
import '../styles/globals.css';

// Preload the Latin faces. Keep the fallback for this view if a font arrives late.
const inter = localFont({
  src: '../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  variable: '--font-inter', weight: '100 900', display: 'optional',
});
const space = localFont({
  src: '../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',
  variable: '--font-space', weight: '300 700', display: 'optional',
});

const visualPreview = process.env.NEXT_PUBLIC_VISUAL_PREVIEW === 'true';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  keywords: 'pokemon type chart, type calculator, weakness calculator, dual type, type matchup, battle simulator',
  authors: [{ name: SITE_NAME }],
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    shortcut: '/favicon.svg',
  },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Pokemon type calculator and type effectiveness calculator',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  robots: {
    index: !visualPreview,
    follow: !visualPreview,
    googleBot: {
      index: !visualPreview,
      follow: !visualPreview,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable + ' ' + space.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('tm-theme')==='light')document.documentElement.dataset.theme='light'}catch{}" }} />
        {!visualPreview && process.env.NEXT_PUBLIC_ADSENSE_ENABLED === 'true' &&
          process.env.NEXT_PUBLIC_ADSENSE_CMP_READY === 'true' && (
            <script
              async
              crossOrigin="anonymous"
              src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9200275562093244"
            />
          )}
        {!visualPreview && (<>
          <script
            defer
            src="https://cloud.umami.is/script.js"
            data-website-id="d4d8f75a-f4ae-4af4-b352-b44f7001d99c"
          />
          <script
            defer
            src="https://www.pvuv.ai/f.js"
            data-site="MXwd43GP"
            data-api="https://in.pvuv.ai"
            data-cookieless="always"
            data-sensors="off"
          />
        </>)}
      </head>
      <body suppressHydrationWarning>
        <header className="tm-header">
          <MobileNav />
        </header>

        <main className="min-h-screen">
          {children}
        </main>

        <footer className="bg-gray-800 text-white py-8 mt-12">
          <div className="container mx-auto px-4 text-center">
            <p className="mb-2">© 2026 TypeMatchup. All rights reserved.</p>
            <nav aria-label="Legal and contact links" className="flex flex-wrap justify-center gap-x-5 gap-y-2 mb-4 text-sm">
              <a href="/blog" className="text-gray-200 hover:text-white hover:underline">Blog</a>
              <a href="/privacy" className="text-gray-200 hover:text-white hover:underline">Privacy</a>
              <a href="/about" className="text-gray-200 hover:text-white hover:underline">About</a>
              <a href="/terms" className="text-gray-200 hover:text-white hover:underline">Terms</a>
              <a href="/disclaimer" className="text-gray-200 hover:text-white hover:underline">Disclaimer</a>
              <a href="/contact" className="text-gray-200 hover:text-white hover:underline">Contact</a>
              <a href="/support" className="text-gray-200 hover:text-white hover:underline">Support</a>
              <a href="/llms.txt" className="text-gray-200 hover:text-white hover:underline">llms.txt</a>
              {!visualPreview && <ConsentSettingsButton />}
            </nav>
            <p className="text-sm text-gray-400">
              Independent fan-made calculators and guides. Type matchups follow the current main-series chart (Generation VI–IX).
            </p>
            <p className="text-xs text-gray-500 mt-4">
              TypeMatchup is an unofficial, fan-made reference. Pokémon trademarks belong to their respective owners.
            </p>
          </div>
        </footer>

        {!visualPreview && <ConsentPreferences />}
        <WebMCPBootstrap />
        {!visualPreview && <ServiceWorkerRegister />}
      </body>
    </html>
  );
}
