import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Reveal } from '@/components/motion/reveal';
import { ProductCard } from '@/components/product/product-card';
import { ButtonLink } from '@/components/ui/button';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { SectionHeading } from '@/components/ui/section-heading';
import type { ProductCardData } from '@/lib/content/card-data';
import { dosageFormLabel } from '@/lib/content/labels';
import type { Product } from '@/lib/content/schemas';

type ProductShowcaseProps = {
  products: Product[];
  cards: ProductCardData[];
};

const FEATURED_SPLIT_THRESHOLD = 8;

/**
 * One spotlight panel per product while the range is small.
 * Splits into Featured + Latest once the catalogue grows past eight products.
 */
export function ProductShowcase({ products, cards }: ProductShowcaseProps) {
  if (products.length === 0) return null;

  if (products.length >= FEATURED_SPLIT_THRESHOLD) {
    const byId = new Map(cards.map((card) => [card.id, card]));
    const featured = products.filter((product) => product.featured).slice(0, 4);
    const latest = [...products]
      .sort((a, b) => (b.launchDate ?? '').localeCompare(a.launchDate ?? '') || a.sortOrder - b.sortOrder)
      .slice(0, 4);

    return (
      <section aria-labelledby="products-heading" className="section-y bg-subtle">
        <div className="container-page space-y-14">
          <div>
            <Reveal>
              <SectionHeading id="products-heading" overline="Products" title="Featured products" />
            </Reveal>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {featured.map((product, index) => {
                const card = byId.get(product.id);
                if (!card) return null;
                return (
                  <li key={product.id}>
                    <Reveal index={index} card>
                      <ProductCard product={card} />
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <Reveal>
              <SectionHeading title="Latest products" />
            </Reveal>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {latest.map((product, index) => {
                const card = byId.get(product.id);
                if (!card) return null;
                return (
                  <li key={product.id}>
                    <Reveal index={index} card>
                      <ProductCard product={card} />
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          </div>
          <ButtonLink href="/products" variant="secondary">
            View all products
            <ArrowRight className="size-5" aria-hidden="true" />
          </ButtonLink>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="products-heading" className="section-y bg-subtle">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            id="products-heading"
            overline="Products"
            title="Our products"
            description="Detailed information for every Scinrex Pharma product, including composition, directions and storage."
          />
        </Reveal>
        <ul className="mt-10 space-y-8 md:space-y-10">
          {products.map((product, index) => (
            <li key={product.id}>
              <Reveal index={index}>
                <Spotlight product={product} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Spotlight({ product }: { product: Product }) {
  const image = stageImage(product);
  const pack = product.variants.find((variant) => variant.status === 'available')?.packSize;
  const stage = panelStage(product.slug);

  return (
    <article className="group overflow-hidden rounded-xl border border-default bg-surface shadow-resting transition-[box-shadow,translate] duration-moderate ease-move hover:-translate-y-0.5 hover:shadow-hover md:grid md:grid-cols-2">
      <div className={`relative aspect-4/3 overflow-hidden md:aspect-auto md:min-h-[20rem] ${stage.panel}`}>
        <span className={`pointer-events-none absolute -right-10 -top-12 size-48 rounded-full blur-2xl ${stage.glow}`} aria-hidden="true" />
        <span
          className="pointer-events-none absolute bottom-[11%] left-[16%] right-[16%] h-8 rounded-[100%] bg-black/20 blur-md"
          aria-hidden="true"
        />
        {image ? (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className={`object-contain p-8 transition-transform duration-slow ease-move group-hover:scale-[1.06] md:p-12 ${
              image.src.includes('/packshot') ? 'pack-photo-shot' : 'pack-photo'
            }`}
          />
        ) : (
          <ImagePlaceholder label={product.name} />
        )}
      </div>
      <div className="flex flex-col justify-center p-6 md:p-10 lg:p-12">
        <p className="type-caption text-accent-strong">{dosageFormLabel(product.dosageForm)}</p>
        <h3 className="type-h3 mt-2 text-primary">
          <Link href={`/products/${product.slug}`} className="hover:text-brand">
            {product.name}
          </Link>
        </h3>
        {product.genericName ? <p className="mt-2 text-secondary">{product.genericName}</p> : null}
        {product.status === 'draft' ? (
          <p className="type-small mt-3 text-secondary">Pending confirmation. Not an approved final version.</p>
        ) : null}
        {product.tagline ? <p className="type-label mt-3 text-brand">{product.tagline}</p> : null}
        {product.highlights.length > 0 ? (
          <ul className="mt-5 space-y-2">
            {product.highlights.map((highlight) => (
              <li key={highlight} className="type-small flex gap-2 text-primary">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>
        ) : product.shortDescription ? (
          <p className="measure mt-4 text-secondary">{product.shortDescription}</p>
        ) : null}
        {pack ? <p className="type-small mt-5 text-muted">Pack size: {pack}</p> : null}
        <ButtonLink href={`/products/${product.slug}`} className="mt-6 self-start" size="md">
          View product details
          <ArrowRight className="size-4" aria-hidden="true" />
        </ButtonLink>
      </div>
    </article>
  );
}

/** Prefer a photographed pack when one exists. The front panel stays for products that have only that file. */
function stageImage(product: Product) {
  const candidates = [product.images.primary, ...product.images.gallery].filter((image) => image != null);
  return candidates.find((image) => image.src.includes('/packshot')) ?? product.images.primary;
}

function panelStage(slug: string) {
  if (slug === 'zefertil') return { panel: 'bg-[#fde8f0]', glow: 'bg-[#f4b7cb]' };
  if (slug === 'nervixa') return { panel: 'bg-[#e7eefb]', glow: 'bg-[#9ec4ef]' };
  if (slug === 'scinex-d') return { panel: 'bg-[#fff6dc]', glow: 'bg-[#ffd56a]' };
  return { panel: 'bg-subtle', glow: 'bg-brand-soft' };
}
