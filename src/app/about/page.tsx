import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { AboutView } from '@/components/about/about-view';
import { PageHeader } from '@/components/layout/page-header';
import { JsonLd } from '@/components/seo/json-ld';
import type { Crumb } from '@/components/ui/breadcrumb';
import { getPage, getSiteSettings } from '@/lib/content/repository';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbJsonLd } from '@/lib/seo/structured-data';

const crumbs: Crumb[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('about');
  if (!page) return {};
  return buildMetadata({
    title: page.seo?.title ?? page.title,
    description: page.seo?.description ?? page.summary,
    path: '/about',
  });
}

export default async function AboutPageRoute() {
  const [page, site] = await Promise.all([getPage('about'), getSiteSettings()]);
  if (!page) notFound();

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageHeader title={page.title} description={page.summary} crumbs={crumbs} />
      <AboutView page={page} site={site} />
    </main>
  );
}
