import { ArrowRight, Stethoscope, Users } from 'lucide-react';
import Link from 'next/link';

import { Reveal } from '@/components/motion/reveal';
import { SafeImage } from '@/components/ui/safe-image';
import { SectionHeading } from '@/components/ui/section-heading';

const panels = [
  {
    title: 'For consumers',
    description:
      'Find clear product information, directions for use and storage guidance for every Scinrex Pharma product.',
    href: '/products',
    label: 'Browse products',
    Icon: Users,
    image: {
      src: '/images/home/consumer.jpg',
      alt: 'A woman in a bright room, looking toward the window beside a closed notebook',
    },
  },
  {
    title: 'For healthcare professionals',
    description:
      'Review composition tables and product details, then contact us with product or distribution enquiries.',
    href: '/contact?enquiry=healthcare-professional',
    label: 'Contact our team',
    Icon: Stethoscope,
    image: {
      src: '/images/home/clinician.jpg',
      alt: 'A pharmacist in a white coat at a consultation counter',
    },
  },
] as const;

export function AudiencePanel() {
  return (
    <section aria-labelledby="audience-heading" className="section-y">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            id="audience-heading"
            overline="Information"
            title="Built for patients and professionals"
            description="Whether you scanned a pack or need detailed product information, the right path starts here."
          />
        </Reveal>
        <ul className="mt-10 grid gap-4 md:grid-cols-2 md:gap-6">
          {panels.map((panel, index) => (
            <li key={panel.title}>
              <Reveal index={index}>
                <Link
                  href={panel.href}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-default bg-surface transition duration-moderate ease-move hover:-translate-y-0.5 hover:border-brand hover:shadow-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-subtle">
                    <SafeImage
                      src={panel.image.src}
                      alt={panel.image.alt}
                      fallbackLabel={panel.title}
                      sizes="(min-width: 768px) 40rem, 100vw"
                      className="object-cover transition duration-moderate ease-move motion-safe:group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6 md:p-8">
                    <span className="grid size-12 place-items-center rounded-md bg-brand-soft text-brand">
                      <panel.Icon className="size-6" aria-hidden="true" />
                    </span>
                    <h3 className="type-h3 mt-5 text-primary group-hover:text-brand">{panel.title}</h3>
                    <p className="mt-3 flex-1 text-secondary">{panel.description}</p>
                    <span className="type-label mt-6 inline-flex items-center gap-2 text-brand">
                      {panel.label}
                      <ArrowRight
                        className="size-4 transition-transform duration-fast group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
