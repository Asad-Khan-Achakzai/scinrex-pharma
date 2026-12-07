import { Reveal } from '@/components/motion/reveal';
import { ButtonLink } from '@/components/ui/button';
import { SafeImage } from '@/components/ui/safe-image';
import type { AboutPage, SiteSettings, TextBlock } from '@/lib/content/schemas';

type AboutViewProps = {
  page: AboutPage;
  site: SiteSettings;
};

function paragraph(blocks: TextBlock[] | undefined): string | undefined {
  return blocks?.find((block) => block.type === 'paragraph')?.text;
}

function leadAndRest(item: string): { lead: string; rest: string } {
  const match = /^(.+?\.)\s+([\s\S]+)$/.exec(item);
  const lead = match?.[1];
  const rest = match?.[2];
  if (!lead || !rest) return { lead: item, rest: '' };
  return { lead, rest };
}

function OwnerMark({ name }: { name: string }) {
  const parts = name.replace(/\(.*?\)/g, '').trim().split(/\s+/);
  const initials = `${parts[0]?.[0] ?? ''}${parts.at(-1)?.[0] ?? ''}`.toUpperCase();

  return (
    <div className="grid place-items-center rounded-[1.75rem] bg-brand-soft px-6 py-10 sm:px-10 sm:py-14">
      <div
        className="grid size-56 place-items-center rounded-full sm:size-64"
        style={{ background: 'radial-gradient(circle at 35% 30%, #ffffff 0%, #d7e6fb 42%, #9eb6e4 100%)' }}
      >
        <svg viewBox="0 0 200 200" className="size-44 sm:size-52" aria-hidden="true">
          <circle cx="100" cy="100" r="78" fill="none" stroke="#21409A" strokeOpacity="0.16" strokeWidth="8" />
          <circle cx="100" cy="100" r="62" fill="none" stroke="#29ABE2" strokeOpacity="0.45" strokeWidth="3" />
          <circle cx="152" cy="54" r="12" fill="#29ABE2" fillOpacity="0.4" />
          <text x="100" y="118" textAnchor="middle" fill="#21409A" fontSize="54" className="font-heading font-semibold">
            {initials}
          </text>
        </svg>
      </div>
    </div>
  );
}

export function AboutView({ page, site }: AboutViewProps) {
  const byId = new Map(page.sections.map((section) => [section.id, section]));
  const story = byId.get('story');
  const aside = ['approach', 'readers', 'reach']
    .map((id) => byId.get(id))
    .filter((section) => section != null);
  const why = byId.get('why');
  const reasons = why?.body.find((block) => block.type === 'list');
  const storyText = paragraph(story?.body);

  return (
    <>
      <section className="section-y" aria-labelledby="about-story-heading">
        <div className="container-page grid items-center gap-10 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-16">
          <Reveal card>
            <figure className="overflow-hidden rounded-[1.35rem] bg-subtle">
              <div className="relative aspect-[16/10] lg:aspect-[3/4]">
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
            {story ? (
              <Reveal index={1}>
                <h2 id="about-story-heading" className="type-h2 text-primary">
                  {story.title}
                </h2>
                {storyText ? <p className="type-lead mt-5 text-secondary">{storyText}</p> : null}
              </Reveal>
            ) : null}

            {aside.length > 0 ? (
              <div className="mt-10 space-y-8">
                {aside.map((section, index) => {
                  const text = paragraph(section.body);
                  return (
                    <Reveal key={section.id} index={index + 2}>
                      <h3 className="type-h3 text-primary">{section.title}</h3>
                      {text ? <p className="mt-3 text-secondary">{text}</p> : null}
                      {section.id === 'reach' && site.contact.addressLines.length > 0 ? (
                        <address className="mt-3 text-primary not-italic">
                          {site.contact.addressLines.map((line) => (
                            <span key={line} className="block">
                              {line}
                            </span>
                          ))}
                        </address>
                      ) : null}
                    </Reveal>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {why && reasons && reasons.type === 'list' ? (
        <section className="section-y border-t border-default" aria-labelledby="about-why-heading">
          <div className="container-page grid items-center gap-10 lg:grid-cols-[minmax(0,1.14fr)_minmax(0,0.86fr)] lg:gap-16">
            <Reveal>
              <h2 id="about-why-heading" className="type-h2 text-primary">
                {why.title}
              </h2>
              <ol className="mt-8 space-y-6">
                {reasons.items.map((item, index) => {
                  const { lead, rest } = leadAndRest(item);
                  return (
                    <li key={item} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
                      <span className="type-h3 text-brand">{index + 1}.</span>
                      <p className="text-secondary">
                        <span className="font-semibold text-primary">{lead} </span>
                        {rest}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </Reveal>

            <Reveal index={1} card>
              <figure className="overflow-hidden rounded-[1.35rem] bg-subtle">
                <div className="relative aspect-[4/3]">
                  <SafeImage
                    src="/images/about/glassware.jpg"
                    alt="Green leaves beside clear glass flasks"
                    fallbackLabel="Glassware"
                    sizes="(min-width: 1024px) 34rem, 100vw"
                    className="object-cover"
                  />
                </div>
              </figure>
            </Reveal>
          </div>
        </section>
      ) : null}

      {page.owner ? (
        <section className="bg-subtle" aria-labelledby="about-owner-heading">
          <div className="container-page section-y grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <p className="type-caption text-accent-strong">Owner</p>
              <h2 id="about-owner-heading" className="type-h2 mt-3 text-primary">
                {page.owner.name}
              </h2>
              {page.owner.knownAs ? (
                <p className="mt-3 text-secondary">Also known as {page.owner.knownAs}</p>
              ) : null}
              <p className="mt-5 text-secondary">{page.owner.summary}</p>
              <ButtonLink href="/contact" variant="secondary" className="mt-8">
                Contact Scinrex Pharma
              </ButtonLink>
            </Reveal>
            <Reveal index={1} card>
              <OwnerMark name={page.owner.name} />
            </Reveal>
          </div>
        </section>
      ) : null}
    </>
  );
}
