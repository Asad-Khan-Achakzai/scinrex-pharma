import type { Metadata } from 'next';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';

import { ContactPageClient } from '@/components/forms/contact-page-client';
import { Reveal } from '@/components/motion/reveal';
import { PageHeader } from '@/components/layout/page-header';
import { JsonLd } from '@/components/seo/json-ld';
import type { Crumb } from '@/components/ui/breadcrumb';
import { Notice } from '@/components/ui/notice';
import { getProducts, getSiteSettings } from '@/lib/content/repository';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbJsonLd } from '@/lib/seo/structured-data';
import { telHref, whatsappHref } from '@/lib/utils/links';

const crumbs: Crumb[] = [
  { label: 'Home', href: '/' },
  { label: 'Contact', href: '/contact' },
];

export const metadata: Metadata = buildMetadata({
  title: 'Contact',
  description: 'Send an enquiry to Scinrex Pharma about products, healthcare information or distribution.',
  path: '/contact',
});

export default async function ContactPage() {
  const [site, products] = await Promise.all([getSiteSettings(), getProducts()]);
  const { contact } = site;

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <PageHeader
        title="Contact"
        description="Product questions, healthcare professional enquiries and distribution requests."
        crumbs={crumbs}
      />
      <div className="container-page grid gap-12 py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
        <Reveal>
        <div>
          <h2 className="type-h3 text-primary">Send a message</h2>
          <p className="type-small mt-2 text-secondary">
            Do not include sensitive personal or medical information in your message.
          </p>
          <div className="mt-6">
            <ContactPageClient products={products.map(({ id, name }) => ({ id, name }))} />
          </div>
        </div>
        </Reveal>

        <Reveal index={1}>
        <aside className="space-y-6">
          <div className="rounded-xl border border-default bg-subtle p-6">
            <h2 className="type-h4 text-primary">Other ways to reach us</h2>
            {!contact.phone && !contact.email && !contact.whatsapp && contact.addressLines.length === 0 ? (
              <Notice tone="info" className="mt-4" title="Contact details pending">
                <p>Phone, email and WhatsApp will appear here once the company supplies them.</p>
              </Notice>
            ) : (
              <ul className="mt-4 space-y-4">
                {contact.addressLines.length > 0 ? (
                  <li className="flex gap-3">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
                    <address className="not-italic">
                      {contact.addressLines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                  </li>
                ) : null}
                {contact.phone ? (
                  <li>
                    <a
                      href={telHref(contact.phone)}
                      className="inline-flex items-center gap-3 font-semibold text-brand hover:underline"
                    >
                      <Phone className="size-5" aria-hidden="true" />
                      {contact.phone}
                    </a>
                  </li>
                ) : null}
                {contact.email ? (
                  <li>
                    <a
                      href={`mailto:${contact.email}`}
                      className="inline-flex items-center gap-3 break-all font-semibold text-brand hover:underline"
                    >
                      <Mail className="size-5 shrink-0" aria-hidden="true" />
                      {contact.email}
                    </a>
                  </li>
                ) : null}
                {contact.whatsapp ? (
                  <li>
                    <a
                      href={whatsappHref(contact.whatsapp)}
                      className="inline-flex items-center gap-3 font-semibold text-brand hover:underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="size-5" aria-hidden="true" />
                      WhatsApp
                    </a>
                  </li>
                ) : null}
              </ul>
            )}
          </div>
        </aside>
        </Reveal>
      </div>
    </main>
  );
}
