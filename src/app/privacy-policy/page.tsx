import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ContentPage } from '@/components/layout/content-page';
import type { Crumb } from '@/components/ui/breadcrumb';
import { getPage } from '@/lib/content/repository';
import { buildMetadata } from '@/lib/seo/metadata';

const crumbs: Crumb[] = [
  { label: 'Home', href: '/' },
  { label: 'Privacy policy', href: '/privacy-policy' },
];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('privacy-policy');
  if (!page) return {};
  return buildMetadata({
    title: page.seo?.title ?? page.title,
    description: page.seo?.description ?? page.summary,
    path: '/privacy-policy',
  });
}

export default async function PrivacyPolicyPage() {
  const page = await getPage('privacy-policy');
  if (!page) notFound();
  return <ContentPage page={page} crumbs={crumbs} />;
}
