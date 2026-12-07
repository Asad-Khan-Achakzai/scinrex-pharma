'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { Expand } from 'lucide-react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';

import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { SafeImage } from '@/components/ui/safe-image';
import type { ImageAsset } from '@/lib/content/schemas';
import { cn } from '@/lib/utils/cn';

/** The full-screen viewer is downloaded only when it is first opened. */
const GalleryViewer = dynamic(() => import('./gallery-viewer').then((module) => module.GalleryViewer), { ssr: false });

type ProductGalleryProps = {
  images: ImageAsset[];
  productName: string;
};

/** Phone: full width. Desktop: half of the 1200px column. */
const MAIN_SIZES = '(min-width: 1024px) 560px, 100vw';

/**
 * Product gallery (plan Section 5.3).
 * - Phones and tablets: swipeable carousel with operable dots.
 * - Desktop: main image with a thumbnail rail; selecting a thumbnail crossfades.
 * - One image: no carousel controls at all.
 * - The frame has a fixed aspect ratio and the image is contained, so
 *   differently shaped packs never shift the layout.
 */
export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const many = images.length > 1;
  const [selected, setSelected] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerLoaded, setViewerLoaded] = useState(false);

  // Swiping is a phone and tablet behaviour; from 1024px the slides are stacked and crossfade.
  const [emblaRef, emblaApi] = useEmblaCarousel({
    active: many,
    align: 'start',
    duration: 12,
    breakpoints: { '(min-width: 1024px)': { active: false } },
  });

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  const show = useCallback(
    (index: number) => {
      setSelected(index);
      if (emblaApi?.internalEngine().options.active) emblaApi.scrollTo(index);
    },
    [emblaApi],
  );

  const openViewer = () => {
    setViewerLoaded(true);
    setViewerOpen(true);
  };

  if (images.length === 0) {
    return (
      <div className="relative aspect-4/3 overflow-hidden rounded-lg border border-default lg:aspect-square">
        <ImagePlaceholder label={productName} />
      </div>
    );
  }

  return (
    <div>
      <div
        className="relative overflow-hidden rounded-xl border border-default bg-subtle shadow-resting"
        role={many ? 'group' : undefined}
        aria-roledescription={many ? 'carousel' : undefined}
        aria-label={many ? `${productName} images` : undefined}
      >
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex touch-pan-y lg:relative lg:block lg:aspect-square">
            {images.map((image, index) => {
              const active = index === selected;
              return (
                <div
                  key={image.src}
                  role={many ? 'group' : undefined}
                  aria-roledescription={many ? 'slide' : undefined}
                  aria-label={many ? `Image ${index + 1} of ${images.length}` : undefined}
                  aria-hidden={many && !active ? true : undefined}
                  className={cn(
                    'relative aspect-4/3 min-w-0 shrink-0 grow-0 basis-full',
                    'lg:absolute lg:inset-0 lg:aspect-auto lg:transition-opacity lg:duration-fast lg:ease-move',
                    active ? 'lg:opacity-100' : 'lg:pointer-events-none lg:opacity-0',
                  )}
                >
                  <button
                    type="button"
                    className="group absolute inset-0 cursor-zoom-in -outline-offset-2"
                    onClick={openViewer}
                    tabIndex={active ? 0 : -1}
                    aria-label={`View larger image: ${image.alt}`}
                  >
                    <SafeImage
                      src={image.src}
                      alt={image.alt}
                      sizes={MAIN_SIZES}
                      fallbackLabel={productName}
                      // Only the first image is high priority; it is the largest element on the page.
                      preload={index === 0}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      fetchPriority={index === 0 ? 'high' : 'auto'}
                      className={cn('object-contain p-6 md:p-10', index === 0 && 'play-pack')}
                    />
                    <span
                      className="absolute end-3 bottom-3 grid size-10 place-items-center rounded-full border border-default bg-surface text-secondary shadow-resting transition-colors duration-instant group-hover:text-brand"
                      aria-hidden="true"
                    >
                      <Expand className="size-4.5" />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {many ? (
          <p
            className="type-label pointer-events-none absolute start-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 text-xs text-secondary tabular-nums lg:hidden"
            aria-hidden="true"
          >
            {selected + 1} / {images.length}
          </p>
        ) : null}
      </div>

      {many ? (
        <>
          {/* Phones and tablets: dots. Each is a 44px button. */}
          <div className="mt-1 flex justify-center lg:hidden">
            {images.map((image, index) => (
              <button
                key={image.src}
                type="button"
                className="group grid size-11 place-items-center"
                aria-label={`Show image ${index + 1} of ${images.length}`}
                aria-current={index === selected ? 'true' : undefined}
                onClick={() => show(index)}
              >
                <span
                  className={cn(
                    'block h-2 rounded-full transition-[width,background-color] duration-fast ease-move',
                    index === selected ? 'w-6 bg-brand' : 'w-2 bg-neutral-400 group-hover:bg-neutral-600',
                  )}
                />
              </button>
            ))}
          </div>

          {/* Desktop: thumbnail rail. */}
          <ul className="mt-4 hidden gap-3 lg:flex">
            {images.map((image, index) => (
              <li key={image.src}>
                <button
                  type="button"
                  className={cn(
                    'relative block size-20 overflow-hidden rounded-md border bg-subtle transition-colors duration-instant',
                    index === selected
                      ? 'border-brand ring-1 ring-blue-600'
                      : 'border-default hover:border-control-hover',
                  )}
                  aria-label={`Show image ${index + 1} of ${images.length}`}
                  aria-current={index === selected ? 'true' : undefined}
                  onClick={() => show(index)}
                >
                  <Image src={image.src} alt="" fill sizes="80px" className="object-contain p-1.5" />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      {viewerLoaded ? (
        <GalleryViewer
          images={images}
          productName={productName}
          open={viewerOpen}
          index={selected}
          onIndexChange={show}
          onClose={() => setViewerOpen(false)}
        />
      ) : null}
    </div>
  );
}
