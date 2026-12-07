import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { SafeImage } from '@/components/ui/safe-image';
import type { ProductCardData } from '@/lib/content/card-data';
import { cn } from '@/lib/utils/cn';

type ProductCardProps = {
  product: ProductCardData;
  headingAs?: 'h2' | 'h3' | 'h4';
  /** `sizes` for the card image; depends on the grid the card sits in. */
  sizes?: string;
  className?: string;
};

export const CARD_IMAGE_SIZES = '(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw';

/**
 * Product card. The whole card is one link (the title link is stretched over
 * it), so there is a single tab stop and a clear accessible name.
 */
export function ProductCard({ product, headingAs: Heading = 'h3', sizes = CARD_IMAGE_SIZES, className }: ProductCardProps) {
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-xl border border-default bg-surface shadow-resting',
        'transition-[box-shadow,translate,border-color] duration-moderate ease-move',
        'hover:-translate-y-1 hover:border-blue-200 hover:shadow-hover active:translate-y-0 active:shadow-resting',
        'has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-focus',
        className,
      )}
    >
      {/* Packs are always shown on a neutral surface so their own colours stand out. */}
      <div className="relative aspect-4/3 overflow-hidden bg-subtle">
        {product.image ? (
          <SafeImage
            src={product.image.src}
            alt=""
            sizes={sizes}
            fallbackLabel={product.name}
            className="object-contain p-5 transition-transform duration-slow ease-move group-hover:scale-[1.08]"
          />
        ) : (
          <ImagePlaceholder label={product.name} />
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 md:p-6">
        {product.categoryName ? <p className="type-caption mb-2 text-accent-strong">{product.categoryName}</p> : null}
        <Heading className="type-h4 text-primary">
          <Link
            href={`/products/${product.slug}`}
            className="outline-none transition-colors duration-instant after:absolute after:inset-0 group-hover:text-brand"
          >
            {product.name}
          </Link>
        </Heading>
        {product.genericName ? <p className="type-small mt-1 text-secondary">{product.genericName}</p> : null}
        {product.pendingConfirmation ? (
          <p className="type-small mt-2 text-secondary">Pending confirmation</p>
        ) : null}
        {product.shortDescription ? (
          <p className="type-small mt-3 line-clamp-2 text-secondary">{product.shortDescription}</p>
        ) : null}
        <p className="type-label mt-auto flex items-center gap-1.5 pt-5 text-sm text-brand" aria-hidden="true">
          View product
          <ArrowRight className="size-4 transition-transform duration-fast ease-move group-hover:translate-x-1" />
        </p>
      </div>
    </article>
  );
}
