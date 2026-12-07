import { ArrowRight, ShieldCheck } from 'lucide-react';

import { Reveal } from '@/components/motion/reveal';
import { ButtonLink } from '@/components/ui/button';
import { SectionHeading } from '@/components/ui/section-heading';
import type { QualityPage } from '@/lib/content/schemas';

type QualityBandProps = {
  quality: QualityPage | null;
};

export function QualityBand({ quality }: QualityBandProps) {
  if (!quality || (quality.sections.length === 0 && !quality.summary && quality.certifications.length === 0)) {
    return null;
  }

  const firstSection = quality.sections[0];

  return (
    <section aria-labelledby="quality-heading" className="section-y bg-inverse text-white">
      <div className="container-page">
        <Reveal>
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeading
                id="quality-heading"
                tone="inverse"
                overline="Quality"
                title={quality.title}
                description={quality.summary}
              />
              {firstSection ? (
                <p className="mt-6 max-w-xl text-white/85">
                  {firstSection.body.find((block) => block.type === 'paragraph')?.text}
                </p>
              ) : null}
              <ButtonLink href="/quality" variant="inverse" className="mt-8">
                Our quality approach
                <ArrowRight className="size-5" aria-hidden="true" />
              </ButtonLink>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {(quality.certifications.length > 0
                ? quality.certifications
                : [{ name: 'Quality-focused manufacturing', holderId: '' }]
              )
                .slice(0, 4)
                .map((item) => (
                  <li
                    key={item.name}
                    className="flex items-start gap-3 rounded-lg border border-inverse bg-inverse-raised p-5"
                  >
                    <ShieldCheck className="mt-0.5 size-6 shrink-0 text-accent" aria-hidden="true" />
                    <span>
                      <span className="block font-heading font-semibold">{item.name}</span>
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
