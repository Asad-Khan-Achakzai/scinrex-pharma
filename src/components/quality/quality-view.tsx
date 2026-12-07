import { ArrowRight, Beaker, ClipboardCheck, Heart, Microscope, Package, Scale, ShieldCheck } from 'lucide-react';

import { Reveal } from '@/components/motion/reveal';
import { ButtonLink } from '@/components/ui/button';
import { Breadcrumb, type Crumb } from '@/components/ui/breadcrumb';
import { SafeImage } from '@/components/ui/safe-image';
import { SectionHeading } from '@/components/ui/section-heading';
import type { Organization, QualityPage } from '@/lib/content/schemas';

type CertificateItem = QualityPage['certifications'][number] & {
  holderName?: string;
};

type QualityViewProps = {
  page: QualityPage;
  manufacturer: Organization | null;
  certificates: CertificateItem[];
  crumbs: Crumb[];
};

const principles = [
  {
    title: 'Scientific integrity',
    text: 'Product decisions and the information we publish stay with the record supplied for each product. A page does not add claims beyond that record.',
    Icon: Microscope,
  },
  {
    title: 'Quality assurance',
    text: 'Reliable products depend on appropriate standards and documented processes, from selection through to the information a reader sees on the pack.',
    Icon: ShieldCheck,
  },
  {
    title: 'Regulatory responsibility',
    text: 'We treat applicable regulatory requirements and responsible practice as part of how a healthcare product is brought to a reader.',
    Icon: Scale,
  },
  {
    title: 'Patient wellbeing',
    text: 'Clear product information, and the wellbeing of the person who uses it, stay at the centre of how we present every listed product.',
    Icon: Heart,
  },
] as const;

const checks = [
  {
    title: 'Raw material verification',
    text: 'Materials are expected to be checked against a specification before they are used.',
  },
  {
    title: 'In-process quality control',
    text: 'Checks during manufacture support consistency from one batch to the next.',
  },
  {
    title: 'Finished product evaluation',
    text: 'A finished product is expected to be reviewed against the specification for that product.',
  },
  {
    title: 'Packaging and labelling inspection',
    text: 'The pack should identify the product and carry the batch and expiry information printed for it.',
  },
] as const;

const ingredientPoints = [
  'Ingredient specifications for the materials a product uses.',
  'Supplier documentation that travels with those materials.',
  'Verification of raw materials before they are used.',
  'Responsible sourcing as a consideration in product quality.',
] as const;

const packagingPoints = [
  { title: 'Packaging inspection', text: 'Packaging is part of keeping a product intact until it is used.' },
  { title: 'Product identification', text: 'The name on the pack should match the product a reader opens on this site.' },
  { title: 'Batch and expiry', text: 'Batch and expiry details belong on the pack, where a reader can check them.' },
  { title: 'Storage and handling', text: 'Storage notes on each product page follow the information supplied for that product.' },
  { title: 'Clear labelling', text: 'Labelling should give healthcare professionals and customers the information printed for that pack.' },
] as const;

const packs = [
  { src: '/images/products/zefertil/front-panel.jpg', alt: 'Front panel of the Zefertil carton, 10 sachets', label: 'Zefertil' },
  { src: '/images/products/nervixa/front-panel.jpg', alt: 'Front panel of the Nervixa carton', label: 'Nervixa' },
  { src: '/images/products/scinex-d/front-panel.jpg', alt: 'Front panel of the Scinex-D carton', label: 'Scinex-D' },
] as const;

export function QualityView({ page, manufacturer, certificates, crumbs }: QualityViewProps) {
  return (
    <>
      <section className="border-b border-default bg-subtle" aria-labelledby="quality-hero-heading">
        <div className="container-page pt-2 pb-12 md:pt-4 md:pb-16">
          <Breadcrumb items={crumbs} />
          <div className="mt-4 grid items-center gap-10 md:mt-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16">
            <div>
              <p className="type-caption text-accent-strong">Quality</p>
              <div className="rise-mask">
                <h1 id="quality-hero-heading" className="type-h1 play-rise mt-3 text-primary">
                  Quality Is at the Heart of Everything We Do.
                </h1>
              </div>
              <div className="rise-mask">
                <p className="type-lead play-rise play-d2 mt-5 max-w-xl text-secondary">
                  At Scinrex Pharma, quality is more than a standard. It is a responsibility that guides our approach to
                  healthcare, product integrity, and the wellbeing of those who trust us.
                </p>
              </div>
            </div>
            <figure className="overflow-hidden rounded-[1.35rem] bg-surface shadow-resting">
              <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3]">
                <SafeImage
                  src="/images/about/laboratory.jpg"
                  alt="A scientist, seen from behind, using a microscope in a laboratory"
                  fallbackLabel="Laboratory"
                  sizes="(min-width: 1024px) 36rem, 100vw"
                  className="object-cover"
                  priority
                />
              </div>
            </figure>
          </div>
        </div>
      </section>

      <section className="section-y" aria-labelledby="quality-approach-heading">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              id="quality-approach-heading"
              overline="Our approach"
              title="Quality Through Every Step."
              description="We believe that quality requires attention at every stage of the product lifecycle. From product selection and manufacturing partnerships to packaging, product information, and customer engagement, we value responsible practices and consistent standards."
            />
          </Reveal>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {principles.map((item, index) => (
              <li key={item.title}>
                <Reveal index={index} card>
                  <article className="flex h-full flex-col rounded-xl border border-default bg-surface p-6 transition duration-moderate ease-move hover:-translate-y-0.5 hover:border-brand hover:shadow-hover">
                    <span className="grid size-12 place-items-center rounded-md bg-brand-soft text-brand">
                      <item.Icon className="size-6" aria-hidden="true" />
                    </span>
                    <h3 className="type-h3 mt-5 text-primary">{item.title}</h3>
                    <p className="mt-3 text-secondary">{item.text}</p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y border-t border-default bg-subtle" aria-labelledby="quality-manufacturing-heading">
        <div className="container-page grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <Reveal>
            <SectionHeading
              id="quality-manufacturing-heading"
              overline="Manufacturing"
              title="Manufacturing with Quality in Mind."
              description="We recognize the importance of responsible manufacturing practices in delivering reliable healthcare products. We work with manufacturing partners whose processes and quality systems are relevant to the standards expected of pharmaceutical and healthcare products."
            />
            <p className="mt-6 max-w-2xl text-secondary">
              {page.manufacturerNote ??
                'Manufacturing is carried out by a named partner. Scinrex Pharma does not operate that site.'}
            </p>
          </Reveal>
          <Reveal index={1} card>
            <aside className="rounded-[1.35rem] bg-brand p-8 text-white shadow-resting md:p-10">
              <p className="type-caption text-white/70">Manufactured by</p>
              <p className="type-h3 mt-3">{manufacturer?.name ?? 'Manufacturing partner'}</p>
              {manufacturer && manufacturer.addressLines.length > 0 ? (
                <address className="mt-4 text-white/85 not-italic">
                  {manufacturer.addressLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              ) : null}
              <p className="mt-6 border-t border-white/20 pt-6 text-sm leading-6 text-white/80">
                The name and address above are the record held for this partner. They are not a description of a
                facility run by Scinrex Pharma.
              </p>
            </aside>
          </Reveal>
        </div>
      </section>

      <section className="section-y" aria-labelledby="quality-control-heading">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              id="quality-control-heading"
              overline="Quality control"
              title="Attention to Quality at Every Stage."
              description="Quality control plays an essential role in maintaining product consistency and integrity. We value appropriate quality checks, documentation, and oversight throughout the manufacturing and product handling process."
            />
            <p className="mt-4 max-w-2xl text-sm text-secondary">
              The steps below are areas of attention in a responsible quality system. They are not a statement that
              Scinrex Pharma runs its own laboratory or carries out each check itself.
            </p>
          </Reveal>
          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {checks.map((step, index) => (
              <li key={step.title} className="relative">
                <Reveal index={index}>
                  <article className="h-full rounded-xl border border-default bg-surface p-6">
                    <div className="flex items-center gap-3">
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand font-heading text-lg font-semibold text-white">
                        {index + 1}
                      </span>
                      {index < checks.length - 1 ? (
                        <span className="hidden h-px flex-1 bg-brand/25 lg:block" aria-hidden="true" />
                      ) : null}
                    </div>
                    <h3 className="type-h3 mt-5 text-primary">{step.title}</h3>
                    <p className="mt-3 text-secondary">{step.text}</p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-y border-t border-default" aria-labelledby="quality-ingredients-heading">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal card>
            <figure className="overflow-hidden rounded-[1.35rem] bg-subtle">
              <div className="relative aspect-[4/3]">
                <SafeImage
                  src="/images/about/glassware.jpg"
                  alt="Glass flasks on a bench, shown as an illustration of laboratory materials"
                  fallbackLabel="Laboratory glassware"
                  sizes="(min-width: 1024px) 36rem, 100vw"
                  className="object-cover"
                />
              </div>
            </figure>
          </Reveal>
          <div>
            <Reveal index={1}>
              <SectionHeading
                id="quality-ingredients-heading"
                overline="Ingredients"
                title="Quality Begins with Ingredients."
                description="The integrity of a healthcare product begins with the quality of its ingredients. Appropriate material specifications, supplier documentation, and verification processes are important considerations in maintaining product quality."
              />
            </Reveal>
            <ul className="mt-8 space-y-4">
              {ingredientPoints.map((point, index) => (
                <li key={point}>
                  <Reveal index={index + 2} quiet>
                    <p className="flex gap-3 text-primary">
                      <Beaker className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
                      <span>{point}</span>
                    </p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-y border-t border-default bg-subtle" aria-labelledby="quality-packaging-heading">
        <div className="container-page">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
            <Reveal>
              <SectionHeading
                id="quality-packaging-heading"
                overline="Packaging"
                title="Protecting Product Integrity."
                description="Product packaging and labeling play an important role in maintaining product integrity and providing clear information to customers and healthcare professionals."
              />
              <ul className="mt-8 space-y-5">
                {packagingPoints.map((point) => (
                  <li key={point.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                    <Package className="mt-1 size-5 text-brand" aria-hidden="true" />
                    <p>
                      <span className="font-heading font-semibold text-primary">{point.title}. </span>
                      <span className="text-secondary">{point.text}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </Reveal>
            <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {packs.map((pack, index) => (
                <li key={pack.src}>
                  <Reveal index={index} card>
                    <figure className="overflow-hidden rounded-xl border border-default bg-surface">
                      <div className="relative aspect-[16/10]">
                        <SafeImage
                          src={pack.src}
                          alt={pack.alt}
                          fallbackLabel={pack.label}
                          sizes="(min-width: 1280px) 16rem, (min-width: 640px) 30vw, 100vw"
                          className="object-contain p-3"
                        />
                      </div>
                      <figcaption className="type-caption border-t border-default px-4 py-3 text-secondary">
                        {pack.label}
                      </figcaption>
                    </figure>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-y" aria-labelledby="quality-standards-heading">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              id="quality-standards-heading"
              overline="Standards"
              title="Standards That Support Quality."
              description="We value recognized quality standards and certifications that support responsible manufacturing and quality management practices."
            />
          </Reveal>
          {certificates.length > 0 ? (
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.map((certificate, index) => (
                <li key={`${certificate.holderId}-${certificate.name}`}>
                  <Reveal index={index} card>
                    <article className="h-full overflow-hidden rounded-xl border border-default bg-surface">
                      {certificate.image ? (
                        <div className="relative aspect-[4/3] bg-subtle">
                          <SafeImage
                            src={certificate.image.src}
                            alt={certificate.image.alt}
                            fallbackLabel={certificate.name}
                            sizes="(min-width: 1024px) 22rem, 100vw"
                            className="object-contain p-4"
                          />
                        </div>
                      ) : null}
                      <div className="p-6">
                        <ClipboardCheck className="size-6 text-brand" aria-hidden="true" />
                        <h3 className="type-h3 mt-4 text-primary">{certificate.name}</h3>
                        {certificate.holderName ? (
                          <p className="mt-2 text-secondary">Held by {certificate.holderName}</p>
                        ) : null}
                      </div>
                    </article>
                  </Reveal>
                </li>
              ))}
            </ul>
          ) : (
            <Reveal index={1}>
              <div className="mt-10 rounded-[1.35rem] border border-default bg-surface px-6 py-10 md:px-10">
                <ClipboardCheck className="size-8 text-brand" aria-hidden="true" />
                <h3 className="type-h3 mt-5 text-primary">Certificates will be shown here when they are confirmed.</h3>
                <p className="mt-3 max-w-2xl text-secondary">
                  A certificate is added only with the document itself and the organisation that holds it. Marks printed
                  on a pack are not listed here as Scinrex Pharma certifications, and no certificate number, issuer, or
                  expiry is shown until that record exists.
                </p>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      <section className="bg-brand text-white" aria-labelledby="quality-contact-heading">
        <div className="container-page py-14 md:py-20">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="type-caption text-white/70">Contact</p>
                <h2 id="quality-contact-heading" className="type-h2 mt-3">
                  Your Trust Matters to Us.
                </h2>
                <p className="type-lead mt-4 text-white/85">
                  We believe in transparency, responsibility, and continuous attention to quality. For quality-related
                  inquiries or further product information, our team is here to assist.
                </p>
              </div>
              <ButtonLink href="/contact" variant="inverse" size="lg">
                Contact Our Team
                <ArrowRight className="size-5" aria-hidden="true" />
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
