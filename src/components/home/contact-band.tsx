import { ArrowRight, Mail, MessageCircle, Phone } from 'lucide-react';

import { Reveal } from '@/components/motion/reveal';
import { ButtonLink } from '@/components/ui/button';
import { SafeImage } from '@/components/ui/safe-image';
import { SectionHeading } from '@/components/ui/section-heading';
import type { SiteSettings } from '@/lib/content/schemas';
import { telHref, whatsappHref } from '@/lib/utils/links';

type ContactBandProps = {
  site: SiteSettings;
};

export function ContactBand({ site }: ContactBandProps) {
  const { contact } = site;

  return (
    <section aria-labelledby="contact-heading" className="section-y bg-brand-soft">
      <div className="container-page grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(16rem,0.8fr)] lg:gap-16">
        <Reveal>
          <SectionHeading
            id="contact-heading"
            overline="Contact"
            title="Talk to Scinrex Pharma"
            description="Product questions, healthcare professional enquiries and distribution requests are welcome."
          />
          <ButtonLink href="/contact" size="lg" className="mt-8">
            Send an enquiry
            <ArrowRight className="size-5" aria-hidden="true" />
          </ButtonLink>
          {(contact.phone || contact.email || contact.whatsapp) && (
            <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
              {contact.phone ? (
                <li>
                  <a href={telHref(contact.phone)} className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:underline">
                    <Phone className="size-5" aria-hidden="true" />
                    {contact.phone}
                  </a>
                </li>
              ) : null}
              {contact.email ? (
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex min-h-11 items-center gap-2 break-all font-semibold text-brand hover:underline"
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
                    className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand hover:underline"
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
        </Reveal>
        <Reveal index={1} card>
          <figure className="overflow-hidden rounded-[1.35rem] bg-surface shadow-resting">
            <div className="relative aspect-[4/3]">
              <SafeImage
                src="/images/home/consultation.jpg"
                alt="A clinician and a visitor talking across a table in a bright room"
                fallbackLabel="A conversation"
                sizes="(min-width: 1024px) 28rem, 100vw"
                className="object-cover"
              />
            </div>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
