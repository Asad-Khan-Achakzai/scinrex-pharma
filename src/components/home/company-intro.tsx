import { ArrowRight } from 'lucide-react';

import { Reveal } from '@/components/motion/reveal';
import { ButtonLink } from '@/components/ui/button';
import { SafeImage } from '@/components/ui/safe-image';
import { SectionHeading } from '@/components/ui/section-heading';
import type { AboutPage } from '@/lib/content/schemas';

type CompanyIntroProps = {
  about: AboutPage | null;
};

/** Short company introduction. Omitted when no approved About content exists. */
export function CompanyIntro({ about }: CompanyIntroProps) {
  if (!about || (!about.summary && !about.mission && !about.vision && about.sections.length === 0)) {
    return null;
  }

  return (
    <section aria-labelledby="company-heading" className="section-y">
      <div className="container-page grid items-center gap-10 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-16">
        <Reveal card>
          <figure className="overflow-hidden rounded-[1.35rem] bg-subtle shadow-resting">
            <div className="relative aspect-[4/3] lg:aspect-[3/4]">
              <SafeImage
                src="/images/about/laboratory.jpg"
                alt="A scientist, seen from behind, using a microscope in a laboratory"
                fallbackLabel="Laboratory"
                sizes="(min-width: 1024px) 34rem, 100vw"
                className="object-cover"
              />
            </div>
          </figure>
        </Reveal>
        <div>
          <Reveal index={1}>
            <SectionHeading
              id="company-heading"
              overline="About us"
              title={about.title}
              description={about.summary}
            />
            {(about.mission || about.vision) && (
              <dl className="mt-10 grid gap-8 sm:grid-cols-2">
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
            )}
            <ButtonLink href="/about" variant="secondary" className="mt-8">
              Learn more about us
              <ArrowRight className="size-5" aria-hidden="true" />
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
