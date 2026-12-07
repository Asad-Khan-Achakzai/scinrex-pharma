import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Button, ButtonLink } from '@/components/ui/button';
import { FilterChip, InfoChip } from '@/components/ui/chip';
import { Field, Input, Select, Textarea, Checkbox } from '@/components/ui/field';
import { Logo } from '@/components/ui/logo';
import { Notice } from '@/components/ui/notice';
import { SectionHeading } from '@/components/ui/section-heading';
import { includeDrafts } from '@/lib/config/site';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: 'Design system',
  path: '/design-system',
  noindex: true,
});

/** Internal review surface. Available only when drafts are included (not on the live site). */
export default function DesignSystemPage() {
  if (!includeDrafts()) notFound();

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <div className="container-page section-y space-y-16">
        <div>
          <p className="type-caption text-accent-strong">Internal</p>
          <h1 className="type-h1 mt-2">Design system review</h1>
          <p className="type-lead measure mt-4 text-secondary">
            Colour, type, controls and feedback states for client review. This page is not indexed and is hidden on
            the live site.
          </p>
        </div>

        <section aria-labelledby="brand-heading" className="space-y-6">
          <SectionHeading id="brand-heading" title="Brand" />
          <div className="flex flex-wrap items-end gap-10">
            <Logo className="h-12" />
            <div className="rounded-lg bg-inverse p-6">
              <Logo variant="reversed" className="h-12" />
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Blue 600', 'bg-brand'],
              ['Cyan 500', 'bg-cyan-500'],
              ['Navy 950', 'bg-inverse'],
              ['Ink', 'bg-[#231F20]'],
            ].map(([label, swatch]) => (
              <li key={label} className="overflow-hidden rounded-lg border border-default">
                <div className={`h-20 ${swatch}`} />
                <p className="type-small px-3 py-2">{label}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="type-heading" className="space-y-4">
          <SectionHeading id="type-heading" title="Typography" />
          <p className="type-display">Display</p>
          <p className="type-h1">Heading 1</p>
          <p className="type-h2">Heading 2</p>
          <p className="type-h3">Heading 3</p>
          <p className="type-h4">Heading 4</p>
          <p className="type-lead">Lead paragraph for introductions.</p>
          <p>Body text uses Inter for long reading and dense tables.</p>
          <p className="type-small text-secondary">Small helper text</p>
          <p className="type-caption">Overline label</p>
        </section>

        <section aria-labelledby="buttons-heading" className="space-y-4">
          <SectionHeading id="buttons-heading" title="Buttons and chips" />
          <div className="flex flex-wrap gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button loading>Loading</Button>
            <Button disabled>Disabled</Button>
            <ButtonLink href="/products" variant="secondary">
              Link button
            </ButtonLink>
          </div>
          <div className="flex flex-wrap gap-2">
            <FilterChip selected>Selected filter</FilterChip>
            <FilterChip selected={false}>Filter</FilterChip>
            <InfoChip>Info chip</InfoChip>
          </div>
        </section>

        <section aria-labelledby="forms-heading" className="max-w-xl space-y-4">
          <SectionHeading id="forms-heading" title="Form controls" />
          <Field id="demo-name" label="Name">
            <Input id="demo-name" placeholder="Your name" />
          </Field>
          <Field id="demo-type" label="Enquiry type">
            <Select id="demo-type" defaultValue="">
              <option value="">Select</option>
              <option value="general">General</option>
            </Select>
          </Field>
          <Field id="demo-message" label="Message" error="Enter a longer message.">
            <Textarea id="demo-message" aria-invalid defaultValue="Too short" />
          </Field>
          <Checkbox id="demo-consent" label="I agree to be contacted." />
        </section>

        <section aria-labelledby="notices-heading" className="space-y-4">
          <SectionHeading id="notices-heading" title="Notices" />
          <Notice tone="info" title="Information">
            <p>Supporting detail for visitors.</p>
          </Notice>
          <Notice tone="warning" title="Warning">
            <p>Something needs attention.</p>
          </Notice>
          <Notice tone="success" title="Success">
            <p>The action completed.</p>
          </Notice>
          <Notice tone="error" title="Error">
            <p>The action could not be completed.</p>
          </Notice>
        </section>
      </div>
    </main>
  );
}
