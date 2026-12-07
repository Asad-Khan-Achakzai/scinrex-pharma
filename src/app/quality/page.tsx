import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { QualityView } from '@/components/quality/quality-view';
import { JsonLd } from '@/components/seo/json-ld';
import type { Crumb } from '@/components/ui/breadcrumb';
import { getOrganizationById, getPage } from '@/lib/content/repository';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbJsonLd } from '@/lib/seo/structured-data';

const crumbs: Crumb[] = [
  { label: 'Home', href: '/' },
  { label: 'Quality', href: '/quality' },
];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('quality');
  if (!page) return {};
  return buildMetadata({
    title: page.seo?.title ?? page.title,
    description: page.seo?.description ?? page.summary,
    path: '/quality',
  });
}

export default async function QualityPageRoute() {
  const page = await getPage('quality');
  if (!page) notFound();

  const manufacturer = page.manufacturerId ? await getOrganizationById(page.manufacturerId) : null;
  const certificates = await Promise.all(
    page.certifications.map(async (certificate) => ({
      ...certificate,
      holderName: (await getOrganizationById(certificate.holderId))?.name,
    })),
  );

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <QualityView page={page} manufacturer={manufacturer} certificates={certificates} crumbs={crumbs} />
    </main>
  );
}
