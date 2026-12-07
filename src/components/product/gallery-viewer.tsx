'use client';

import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

import { Modal } from '@/components/ui/modal';
import type { ImageAsset } from '@/lib/content/schemas';
import { cn } from '@/lib/utils/cn';

type GalleryViewerProps = {
  images: ImageAsset[];
  productName: string;
  open: boolean;
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

const control =
  'inline-grid size-11 place-items-center rounded-full bg-white/10 text-white transition-colors duration-instant ' +
  'hover:bg-white/20 active:bg-white/30';

/**
 * Full-screen image viewer: larger image, one zoom toggle, previous and next,
 * Escape to close. Runs inside a native dialog, so focus is trapped and
 * returned to the gallery on close.
 */
export function GalleryViewer({ images, productName, open, index, onIndexChange, onClose }: GalleryViewerProps) {
  const [zoomed, setZoomed] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const image = images[index] ?? images[0];
  const many = images.length > 1;

  const go = (step: number) => {
    setZoomed(false);
    onIndexChange((index + step + images.length) % images.length);
  };

  const close = () => {
    setZoomed(false);
    onClose();
  };

  // Centre the enlarged image when zoom is switched on.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!zoomed || !scroller) return;
    scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
    scroller.scrollTop = (scroller.scrollHeight - scroller.clientHeight) / 2;
  }, [zoomed, index]);

  if (!image) return null;

  return (
    <Modal
      open={open}
      onClose={close}
      label={`${productName} image viewer`}
      placement="full"
      scrimClassName="bg-navy-950/95"
      panelClassName="on-dark flex flex-col text-white"
    >
      <div
        className="flex h-full flex-col"
        onKeyDown={(event) => {
          // While zoomed, the arrow keys pan the image instead.
          if (!many || zoomed) return;
          if (event.key === 'ArrowLeft') go(-1);
          if (event.key === 'ArrowRight') go(1);
        }}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 p-3 md:p-4">
          <p className="type-label ps-2 text-sm text-white/80 tabular-nums" aria-live="polite">
            {many ? `Image ${index + 1} of ${images.length}` : productName}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={control}
              aria-pressed={zoomed}
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              onClick={() => setZoomed((value) => !value)}
            >
              {zoomed ? (
                <ZoomOut className="size-5" aria-hidden="true" />
              ) : (
                <ZoomIn className="size-5" aria-hidden="true" />
              )}
            </button>
            <button type="button" className={control} aria-label="Close image viewer" onClick={close}>
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative min-h-0 flex-1">
          <div
            ref={scrollerRef}
            className={cn('absolute inset-0', zoomed ? 'overflow-auto overscroll-contain' : 'overflow-hidden')}
            // Lets keyboard users pan the enlarged image with the arrow keys.
            tabIndex={zoomed ? 0 : -1}
            role={zoomed ? 'group' : undefined}
            aria-label={zoomed ? 'Enlarged image, scroll to pan' : undefined}
          >
            <div
              className={cn('relative', zoomed ? 'h-[200%] w-[200%] cursor-zoom-out' : 'h-full w-full cursor-zoom-in')}
              onClick={() => setZoomed((value) => !value)}
            >
              <Image
                key={image.src}
                src={image.src}
                alt={image.alt}
                fill
                sizes={zoomed ? '200vw' : '100vw'}
                className="object-contain p-2 md:p-6"
              />
            </div>
          </div>

          {many && !zoomed ? (
            <>
              <button
                type="button"
                className={cn(control, 'absolute start-3 top-1/2 -translate-y-1/2')}
                aria-label="Previous image"
                onClick={() => go(-1)}
              >
                <ChevronLeft className="size-6" aria-hidden="true" />
              </button>
              <button
                type="button"
                className={cn(control, 'absolute end-3 top-1/2 -translate-y-1/2')}
                aria-label="Next image"
                onClick={() => go(1)}
              >
                <ChevronRight className="size-6" aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
