import type { ReactNode } from 'react';

import { PageHeader } from '@/components/layout/page-header';
import { Reveal } from '@/components/motion/reveal';
import { JsonLd } from '@/components/seo/json-ld';
import type { Crumb } from '@/components/ui/breadcrumb';
import { PendingContent } from '@/components/ui/pending-content';
import { TextBlocks } from '@/components/ui/text-blocks';
import type { AboutPage, Page, QualityPage } from '@/lib/content/schemas';
import { breadcrumbJsonLd } from '@/lib/seo/structured-data';

type ContentPageProps = {
  page: Page | AboutPage | QualityPage;
  crumbs: Crumb[];
  /** Extra content below the standard sections, for example manufacturer notes. */
  children?: ReactNode;
};

/** Shared layout for About, Quality, Privacy and Terms. */
export function ContentPage({ page, crumbs, children }: ContentPageProps) {
  const about = 'mission' in page || 'vision' in page ? (page as AboutPage) : null;

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageHeader title={page.title} description={page.summary} crumbs={crumbs} />
      <div className="container-page py-10 md:py-14">
        {page.status === 'draft' ? (
          <Reveal>
            <PendingContent className="mb-8">
              This page is a draft. It is visible in previews and will not appear on the live site until published.
            </PendingContent>
          </Reveal>
        ) : null}

        {about && (about.mission || about.vision) ? (
          <dl className="mb-12 grid gap-6 sm:grid-cols-2">
            {about.mission ? (
              <div className="rounded-lg border border-default bg-subtle p-6">
                <dt className="type-caption text-accent-strong">Mission</dt>
                <dd className="mt-3 text-primary">{about.mission}</dd>
              </div>
            ) : null}
            {about.vision ? (
              <div className="rounded-lg border border-default bg-subtle p-6">
                <dt className="type-caption text-accent-strong">Vision</dt>
                <dd className="mt-3 text-primary">{about.vision}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}

        {page.sections.length > 0 ? (
          <div className="measure space-y-12">
            {page.sections.map((section, index) => (
              <Reveal key={section.id} index={index}>
                <section aria-labelledby={section.id}>
                  <h2 id={section.id} className="type-h3 text-primary">
                    {section.title}
                  </h2>
                  <TextBlocks blocks={section.body} className="mt-4" />
                </section>
              </Reveal>
            ))}
          </div>
        ) : !about?.mission && !about?.vision && !children ? (
          <Reveal>
            <PendingContent>
              Company-supplied content for this page has not been provided yet. Sections will appear here once approved.
            </PendingContent>
          </Reveal>
        ) : null}

        {children}
      </div>
    </main>
  );
}
