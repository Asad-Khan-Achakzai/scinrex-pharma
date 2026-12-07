import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ContentPage } from '@/components/layout/content-page';
import type { Crumb } from '@/components/ui/breadcrumb';
import { getPage } from '@/lib/content/repository';
import { buildMetadata } from '@/lib/seo/metadata';

const crumbs: Crumb[] = [
  { label: 'Home', href: '/' },
  { label: 'Terms of use', href: '/terms' },
];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('terms');
  if (!page) return {};
  return buildMetadata({
    title: page.seo?.title ?? page.title,
    description: page.seo?.description ?? page.summary,
    path: '/terms',
  });
}

export default async function TermsPage() {
  const page = await getPage('terms');
  if (!page) notFound();
  return <ContentPage page={page} crumbs={crumbs} />;
}
