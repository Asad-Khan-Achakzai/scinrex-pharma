import { Check, Download, FileText, Info, MessageCircle, TriangleAlert } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Reveal } from '@/components/motion/reveal';
import { CompositionTable } from '@/components/product/composition-table';
import { InfoSection } from '@/components/product/info-section';
import { JumpNav, type JumpLink } from '@/components/product/jump-nav';
import { ProductCard } from '@/components/product/product-card';
import { ProductGallery } from '@/components/product/product-gallery';
import { JsonLd } from '@/components/seo/json-ld';
import { Breadcrumb, type Crumb } from '@/components/ui/breadcrumb';
import { ButtonLink } from '@/components/ui/button';
import { InfoChip } from '@/components/ui/chip';
import { Notice } from '@/components/ui/notice';
import { TextBlocks } from '@/components/ui/text-blocks';
import { toCardData } from '@/lib/content/card-data';
import { getPublicFileSize } from '@/lib/content/documents';
import { documentTypeLabel, dosageFormLabel, formatDate, formatFileSize, languageLabel } from '@/lib/content/labels';
import {
  getAllCategories,
  getCategoryById,
  getOrganizationById,
  getProductById,
  getProductBySlug,
  getProductPages,
  getRelatedProducts,
  getSiteSettings,
} from '@/lib/content/repository';
import type { Organization } from '@/lib/content/schemas';
import { buildMetadata } from '@/lib/seo/metadata';
import { breadcrumbJsonLd, productJsonLd } from '@/lib/seo/structured-data';
import { enquiryHref, whatsappHref } from '@/lib/utils/links';

type PageProps = { params: Promise<{ slug: string }> };

/** Every product page is built ahead of time; any other address is a 404. */
export const dynamicParams = false;

export async function generateStaticParams() {
  const products = await getProductPages();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  // Name, generic line and brand. The description is approved text or nothing; it is never generated.
  const title = product.seo?.title ?? (product.genericName ? `${product.name}: ${product.genericName}` : product.name);
  return buildMetadata({
    title,
    description: product.seo?.description ?? product.shortDescription,
    path: `/products/${product.slug}`,
    image: product.seo?.image ?? product.images.primary,
    noindex: product.status !== 'published',
  });
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [category, site, manufacturedBy, manufacturedFor, related, categories, successor, documents] = await Promise.all([
    getCategoryById(product.categoryId),
    getSiteSettings(),
    getOrganizationById(product.manufacturedById),
    getOrganizationById(product.manufacturedForId),
    getRelatedProducts(product),
    getAllCategories(),
    product.successorId ? getProductById(product.successorId) : null,
    Promise.all(product.documents.map(async (doc) => ({ ...doc, size: await getPublicFileSize(doc.file) }))),
  ]);

  const images = [product.images.primary, ...product.images.gallery].filter((image) => image !== undefined);
  const availableVariants = product.variants.filter((variant) => variant.status === 'available');
  const leaflet = documents.find((doc) => doc.type === 'leaflet');
  const discontinued = product.status === 'discontinued';
  const registration = product.registration?.display ? product.registration : null;

  const hasOverview = Boolean(product.description || product.benefits.length > 0 || product.intendedUse);
  const hasUsage = Boolean(product.directions || product.dosage);
  const hasSafety = product.warnings.length > 0 || product.precautions.length > 0;
  const hasManufacturer = Boolean(manufacturedBy || manufacturedFor || registration);

  // The jump navigation lists only the sections this product has.
  const jumpLinks: JumpLink[] = [
    hasOverview ? { id: 'overview', label: 'Overview' } : null,
    product.composition ? { id: 'composition', label: 'Composition' } : null,
    hasUsage ? { id: 'directions', label: 'Directions' } : null,
    hasSafety ? { id: 'warnings', label: 'Warnings' } : null,
    product.storage.length > 0 ? { id: 'storage', label: 'Storage' } : null,
    product.variants.length > 1 ? { id: 'packs', label: 'Packs' } : null,
    hasManufacturer ? { id: 'manufacturer', label: 'Manufacturer' } : null,
    documents.length > 0 ? { id: 'documents', label: 'Documents' } : null,
    product.additionalSections.length > 0 ? { id: 'more-information', label: 'More information' } : null,
  ].filter((link) => link !== null);

  const crumbs: Crumb[] = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    ...(category && !discontinued ? [{ label: category.name, href: `/categories/${category.slug}` }] : []),
    { label: product.name, href: `/products/${product.slug}` },
  ];

  const imagesAreProvisional = images.some((image) => image.provisional);

  return (
    <main id="main" tabIndex={-1} className="flex-1 outline-none" data-jump-nav data-product-id={product.id}>
      <JsonLd
        data={[
          productJsonLd(product, { category, brand: site, manufacturer: manufacturedBy }),
          breadcrumbJsonLd(crumbs),
        ]}
      />

      <div className="container-page pt-2 pb-16 md:pt-4 md:pb-20 lg:pb-24">
        <Breadcrumb items={crumbs} />

        {discontinued ? (
          <Notice tone="warning" title="This product has been discontinued" titleAs="h2" className="mt-3 mb-2">
            <p>The information on this page is kept for anyone who still has this product.</p>
            {successor ? (
              <p className="mt-1">
                It has been replaced by{' '}
                <Link href={`/products/${successor.slug}`} className="prose-link font-semibold">
                  {successor.name}
                </Link>
                .
              </p>
            ) : null}
          </Notice>
        ) : null}

        <div className="mt-3 lg:mt-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-16">
          {/* Gallery: sticky in the first column on desktop. */}
          <div className="lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]">
            <ProductGallery images={images} productName={product.name} />
            {imagesAreProvisional ? (
              <p className="type-small mt-3 text-secondary">
                These photographs are provisional and are pending final pack images.
              </p>
            ) : null}
          </div>

          <div className="mt-8 min-w-0 lg:mt-0">
            {/* ---------- Identity ---------- */}
            <div>
              {category ? (
                <p className="type-caption mb-3">
                  <Link
                    href={`/categories/${category.slug}`}
                    className="inline-flex min-h-6 items-center text-accent-strong underline-offset-4 hover:underline"
                  >
                    {category.name}
                  </Link>
                </p>
              ) : null}

              <div className="rise-mask">
                <h1 className="type-h1 play-rise text-primary">{product.name}</h1>
              </div>

              {product.nameUrdu ? (
                <p className="mt-2 text-xl leading-relaxed text-secondary">
                  <span lang="ur" dir="rtl" className="inline-block">
                    {product.nameUrdu}
                  </span>
                </p>
              ) : null}

              {product.genericName ? (
                <div className="rise-mask">
                  <p className="type-lead play-rise play-d2 mt-3 text-secondary">{product.genericName}</p>
                </div>
              ) : null}
              {product.tagline ? <p className="type-label mt-3 text-base text-brand">{product.tagline}</p> : null}

              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Form and pack size">
                <li>
                  <InfoChip>{dosageFormLabel(product.dosageForm)}</InfoChip>
                </li>
                {availableVariants.map((variant) => (
                  <li key={variant.id}>
                    <InfoChip>{variant.packSize}</InfoChip>
                  </li>
                ))}
              </ul>

              {product.shortDescription ? (
                <p className="measure mt-5 text-primary">{product.shortDescription}</p>
              ) : null}

              {product.highlights.length > 0 ? (
                <ul className="mt-5 space-y-2.5">
                  {product.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2.5">
                      <Check className="mt-1 size-5 shrink-0 text-accent-strong" aria-hidden="true" strokeWidth={2.25} />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {product.regulatoryStatement ? (
                <p className="type-small mt-6 flex items-start gap-2.5 rounded-md bg-subtle px-4 py-3 text-primary">
                  <Info className="mt-0.5 size-4 shrink-0 text-secondary" aria-hidden="true" />
                  <span>{product.regulatoryStatement}</span>
                </p>
              ) : null}
            </div>

            {/* ---------- Actions: one primary button ---------- */}
            <div className="play-quiet play-d3 mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap" data-print="hide">
              {leaflet ? (
                <ButtonLink href={leaflet.file} size="lg" external>
                  <Download className="size-5" aria-hidden="true" />
                  Download leaflet
                </ButtonLink>
              ) : null}
              <ButtonLink href={enquiryHref(product.id)} size="lg" variant={leaflet ? 'secondary' : 'primary'}>
                Enquire about this product
              </ButtonLink>
              {site.contact.whatsapp ? (
                <ButtonLink
                  href={whatsappHref(site.contact.whatsapp, `Enquiry about ${product.name}`)}
                  size="lg"
                  variant="secondary"
                >
                  <MessageCircle className="size-5" aria-hidden="true" />
                  WhatsApp
                </ButtonLink>
              ) : null}
            </div>

            {product.status === 'draft' ? (
              <Notice tone="warning" title="Pending client confirmation" className="mt-6">
                <p>
                  Shown for review. This is not an approved final version. Medical details remain pending
                  confirmation, and the photographs are not final pack images.
                </p>
              </Notice>
            ) : null}

            {/* ---------- Jump navigation ---------- */}
            {/* A direct child of this column, so it can stick for the column's full height. */}
            <JumpNav links={jumpLinks} />

            {/* ---------- Information sections: rendered only when the product has the data ---------- */}
            <div>
              {hasOverview ? (
                <InfoSection id="overview" title="Overview">
                  {product.description ? <TextBlocks blocks={product.description} /> : null}
                  {product.intendedUse ? (
                    <div className={product.description ? 'mt-6' : undefined}>
                      <h3 className="type-h4">Intended use</h3>
                      <p className="measure mt-2">{product.intendedUse}</p>
                    </div>
                  ) : null}
                  {product.benefits.length > 0 ? (
                    <div className={product.description || product.intendedUse ? 'mt-6' : undefined}>
                      <h3 className="type-h4">Benefits</h3>
                      <div className="prose measure mt-2">
                        <ul>
                          {product.benefits.map((benefit) => (
                            <li key={benefit}>{benefit}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : null}
                </InfoSection>
              ) : null}

              {product.composition ? (
                <InfoSection id="composition" title="Composition">
                  <CompositionTable composition={product.composition} />
                </InfoSection>
              ) : null}

              {hasUsage ? (
                <InfoSection id="directions" title="Directions and dosage">
                  {product.dosage ? (
                    <div>
                      <h3 className="type-h4">Dosage</h3>
                      <TextBlocks blocks={product.dosage} headingAs="h4" className="mt-2" />
                    </div>
                  ) : null}
                  {product.directions ? (
                    <div className={product.dosage ? 'mt-6' : undefined}>
                      <h3 className="type-h4">Directions for use</h3>
                      <TextBlocks blocks={product.directions} headingAs="h4" className="mt-2" />
                    </div>
                  ) : null}
                </InfoSection>
              ) : null}

              {hasSafety ? (
                <InfoSection id="warnings" title="Warnings and precautions">
                  {/* Set apart by icon, heading and border, not by colour alone. */}
                  <div className="rounded-lg border border-warning/40 border-s-4 border-s-warning bg-warning-soft p-4 md:p-5">
                    {product.warnings.length > 0 ? (
                      <div>
                        <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
                          <TriangleAlert className="size-5 shrink-0 text-warning" aria-hidden="true" />
                          Warnings
                        </h3>
                        <ul className="mt-2 space-y-1.5 ps-7">
                          {product.warnings.map((warning) => (
                            <li key={warning}>{warning}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {product.precautions.length > 0 ? (
                      <div className={product.warnings.length > 0 ? 'mt-5' : undefined}>
                        <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
                          <Info className="size-5 shrink-0 text-warning" aria-hidden="true" />
                          Precautions
                        </h3>
                        <ul className="mt-2 space-y-1.5 ps-7">
                          {product.precautions.map((precaution) => (
                            <li key={precaution}>{precaution}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </InfoSection>
              ) : null}

              {product.storage.length > 0 ? (
                <InfoSection id="storage" title="Storage">
                  <div className="prose measure">
                    <ul>
                      {product.storage.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                </InfoSection>
              ) : null}

              {product.variants.length > 1 ? (
                <InfoSection id="packs" title="Packs and variants">
                  <ul className="divide-y divide-default border-y border-default">
                    {product.variants.map((variant) => (
                      <li key={variant.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3.5">
                        <span className="font-semibold">{variant.label}</span>
                        <span className="type-small text-secondary">
                          {variant.packSize}
                          {variant.status === 'discontinued' ? ' (discontinued)' : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </InfoSection>
              ) : null}

              {hasManufacturer ? (
                <InfoSection id="manufacturer" title="Manufacturer" collapsibleOnPhone>
                  <dl className="grid gap-6 sm:grid-cols-2">
                    {manufacturedBy ? <OrganizationEntry label="Manufactured by" organization={manufacturedBy} /> : null}
                    {manufacturedFor ? (
                      <OrganizationEntry label="Manufactured for" organization={manufacturedFor} />
                    ) : null}
                    {registration ? (
                      <div>
                        <dt className="type-caption text-muted">{registration.label}</dt>
                        <dd className="mt-1.5 font-semibold tabular-nums">{registration.value}</dd>
                      </div>
                    ) : null}
                  </dl>
                </InfoSection>
              ) : null}

              {documents.length > 0 ? (
                <InfoSection id="documents" title="Documents" collapsibleOnPhone>
                  <ul className="space-y-3">
                    {documents.map((doc) => (
                      <li key={doc.file}>
                        <a
                          href={doc.file}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center gap-4 rounded-lg border border-default p-4 transition-colors duration-instant hover:border-brand hover:bg-brand-soft"
                        >
                          <FileText className="size-6 shrink-0 text-brand" aria-hidden="true" strokeWidth={1.75} />
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold text-primary group-hover:text-brand">{doc.title}</span>
                            <span className="type-small block text-secondary">
                              {[
                                documentTypeLabel(doc.type),
                                languageLabel(doc.language),
                                doc.size ? `PDF, ${formatFileSize(doc.size)}` : 'PDF',
                              ].join(' · ')}
                              <span className="sr-only"> (opens in a new tab)</span>
                            </span>
                          </span>
                          <Download className="size-5 shrink-0 text-secondary group-hover:text-brand" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </InfoSection>
              ) : null}

              {product.additionalSections.length > 0 ? (
                <InfoSection id="more-information" title="More information" collapsibleOnPhone>
                  <div className="space-y-8">
                    {product.additionalSections.map((section) => (
                      <div key={section.title}>
                        <h3 className="type-h4">{section.title}</h3>
                        <TextBlocks blocks={section.body} headingAs="h4" className="mt-2" />
                      </div>
                    ))}
                  </div>
                </InfoSection>
              ) : null}
            </div>

            {/* ---------- Review line ---------- */}
            {product.approval ? (
              <p className="type-small border-t border-default pt-6 text-muted">
                Information last reviewed {formatDate(product.approval.approvedOn)}. Revision {product.revision}.
              </p>
            ) : (
              <p className="type-small border-t border-default pt-6 text-muted">
                This information has not been reviewed or approved by the company.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ---------- Related products ---------- */}
      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="border-t border-default bg-subtle" data-print="hide">
          <div className="container-page section-y">
            <Reveal>
              <h2 id="related-heading" className="type-h2">
                Related products
              </h2>
            </Reveal>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
              {related.map((item, index) => (
                <li key={item.id}>
                  <Reveal index={index} card>
                  <ProductCard
                    product={toCardData(item, categories)}
                    sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
                  />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </main>
  );
}

function OrganizationEntry({ label, organization }: { label: string; organization: Organization }) {
  return (
    <div>
      <dt className="type-caption text-muted">{label}</dt>
      <dd className="mt-1.5">
        <span className="block font-semibold">{organization.name}</span>
        {organization.addressLines.length > 0 ? (
          <span className="type-small block text-secondary">
            {organization.addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </span>
        ) : null}
      </dd>
    </div>
  );
}
