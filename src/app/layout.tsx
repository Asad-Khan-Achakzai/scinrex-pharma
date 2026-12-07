import type { Metadata, Viewport } from 'next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { ReactNode } from 'react';

import { PreviewBanner } from '@/components/layout/preview-banner';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { MotionProvider } from '@/components/motion/motion-provider';
import { getSiteOrigin, isProductionBuild } from '@/lib/config/site';
import { getSiteSettings } from '@/lib/content/repository';
import { inter, poppins } from '@/lib/fonts';

import '@/styles/globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteSettings();
  const index = isProductionBuild();
  return {
    metadataBase: new URL(getSiteOrigin()),
    title: { default: site.name, template: `%s | ${site.name}` },
    description: site.description,
    applicationName: site.name,
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: { type: 'website', siteName: site.name, locale: 'en' },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: '#21409a',
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <MotionProvider>
          <a
            href="#main"
            className="type-label sr-only rounded-md bg-brand px-4 py-3 text-on-brand focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50"
          >
            Skip to main content
          </a>
          <PreviewBanner />
          <SiteHeader />
          {children}
          <SiteFooter />
        </MotionProvider>
        {/* Real-visitor Core Web Vitals. The script exists only on Vercel deployments. */}
        {process.env.VERCEL ? <SpeedInsights /> : null}
      </body>
    </html>
  );
}
