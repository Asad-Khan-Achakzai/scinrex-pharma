'use client';

import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import { useRef, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from 'react';

import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import type { ImageAsset, Slide } from '@/lib/content/schemas';
import { cn } from '@/lib/utils/cn';

import { campaignCreative } from './campaign-ads';

function HeroLine({
  delay,
  play,
  children,
}: {
  delay?: string;
  /** The first slide starts its entrance in the markup, before JavaScript. */
  play?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="rise-mask">
      <div
        className={cn('hero-line', play && 'is-playing')}
        style={delay ? ({ '--hero-delay': delay } as CSSProperties) : undefined}
      >
        {children}
      </div>
    </div>
  );
}

type CampaignTone = 'rose' | 'navy' | 'sun';

/** Each product keeps its own colour world. Unknown slides fall back to the brand navy. */
function campaignTone(id: string): CampaignTone {
  if (id.includes('zefertil')) return 'rose';
  if (id.includes('scinex')) return 'sun';
  return 'navy';
}

/** Ignore the click that finishes a drag, so swiping the slider does not open the product. */
function useDragClickGuard() {
  const start = useRef({ x: 0, y: 0 });
  const dragged = useRef(false);

  return {
    onPointerDown(event: PointerEvent) {
      if (event.button !== 0) return;
      start.current = { x: event.clientX, y: event.clientY };
      dragged.current = false;
    },
    onPointerMove(event: PointerEvent) {
      if (event.buttons !== 1) return;
      const dx = event.clientX - start.current.x;
      const dy = event.clientY - start.current.y;
      if (dx * dx + dy * dy > 100) dragged.current = true;
    },
    onClick(event: MouseEvent) {
      if (!dragged.current) return;
      event.preventDefault();
      event.stopPropagation();
      dragged.current = false;
    },
  };
}

function CampaignMotif({ tone }: { tone: CampaignTone }) {
  if (tone === 'rose') {
    return (
      <svg className="campaign-motif campaign-motif-rose" viewBox="0 0 160 160" aria-hidden="true">
        <path
          d="M86 18c24 6 40 28 34 52-4 16 2 30 16 42-30 10-58-2-72-24C48 64 54 32 78 20c2 0 6-2 8-2z"
          fill="currentColor"
        />
        <path
          d="M78 36c14 4 22 16 18 30-6 16-20 22-34 16 2-20 4-36 16-46z"
          fill="currentColor"
          opacity="0.55"
        />
      </svg>
    );
  }

  if (tone === 'navy') {
    return (
      <svg className="campaign-motif campaign-motif-navy" viewBox="0 0 360 72" fill="none" aria-hidden="true">
        <path
          d="M4 40c32-22 52-22 84 0s52 22 84 0 52-22 84 0 52 22 84 0"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <path
          d="M4 54c32-16 52-16 84 0s52 16 84 0 52-16 84 0 52 16 84 0"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          opacity="0.55"
        />
      </svg>
    );
  }

  return null;
}

type HeroSlideProps = {
  slide: Slide;
  /** Pack image of the linked product, used when the slide has no banner artwork. */
  productImage?: ImageAsset;
  overline?: string;
  /** Approved product tagline, when the company has supplied one. */
  support?: string;
  /** The first slide is the largest paint on the homepage and loads with high priority. */
  first: boolean;
  /** Leaves room for the slider controls when there is more than one slide. */
  hasControls: boolean;
};

/**
 * One hero advertisement.
 * - Banner artwork, when the company has supplied a finished campaign image.
 * - Otherwise a full-bleed campaign built around the real pack shot: its own
 *   colour world, headline, and a short supporting line.
 * The whole frame is the link to the product. Arrows and dots live outside it.
 */
export function HeroSlide({ slide, productImage, overline, support, first, hasControls }: HeroSlideProps) {
  if (slide.image) {
    return <ArtworkSlide slide={slide} image={slide.image} first={first} hasControls={hasControls} />;
  }

  return (
    <CampaignSlide
      slide={slide}
      productImage={productImage}
      overline={overline}
      support={support}
      first={first}
      hasControls={hasControls}
    />
  );
}

function CampaignSlide({ slide, productImage, overline, support, first, hasControls }: HeroSlideProps) {
  const tone = campaignTone(slide.id);
  const creative = campaignCreative(slide.id);
  const line = support || creative?.support || slide.text;
  const Heading = first ? 'h1' : 'h2';
  const guard = useDragClickGuard();
  const className = cn('campaign', hasControls && 'campaign-has-controls', creative && 'campaign-ad');

  const frame = (
    <>
      {creative ? (
        <div className="campaign-portrait" aria-hidden="true">
          <Image
            src={creative.lifestyle.src}
            alt=""
            fill
            draggable={false}
            sizes="(min-width: 768px) 58vw, 100vw"
            preload={first}
            loading="eager"
            fetchPriority={first ? 'high' : 'auto'}
            className={cn('campaign-lifestyle', first && 'is-playing')}
          />
        </div>
      ) : null}
      <div className="campaign-sheen" aria-hidden="true" />
      <div className="campaign-glow" aria-hidden="true" />
      {creative ? null : <CampaignMotif tone={tone} />}

      <div className="campaign-copy">
        {overline ? (
          <HeroLine play={first}>
            <p className="campaign-kicker">{overline}</p>
          </HeroLine>
        ) : null}
        <HeroLine play={first} delay="0.08s">
          <Heading className="campaign-title">{creative?.headline ?? slide.heading}</Heading>
        </HeroLine>
        {line ? (
          <HeroLine play={first} delay="0.16s">
            <p className="campaign-support">{line}</p>
          </HeroLine>
        ) : null}
        {creative && creative.facts.length > 0 ? (
          <HeroLine play={first} delay="0.24s">
            <ul className="campaign-facts">
              {creative.facts.map((fact) => (
                <li key={fact.name}>
                  <span>{fact.name}</span>
                  {fact.detail ? <span className="campaign-fact-detail">{fact.detail}</span> : null}
                </li>
              ))}
            </ul>
          </HeroLine>
        ) : null}
        {creative && slide.cta ? (
          <HeroLine play={first} delay="0.32s">
            <span className="campaign-cta">
              {creative.cta}
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </HeroLine>
        ) : null}
      </div>

      <div className="campaign-product">
        {tone === 'sun' ? (
          <div className="campaign-rays-clip" aria-hidden="true">
            <div className="campaign-rays" />
          </div>
        ) : null}
        <div className="campaign-float">
          {productImage ? (
            <Image
              src={creative?.pack?.src ?? productImage.src}
              alt={productImage.alt}
              fill
              draggable={false}
              sizes="(min-width: 768px) 42vw, 86vw"
              preload={first}
              loading="eager"
              fetchPriority={first ? 'high' : 'auto'}
              className={cn('hero-pack', first && 'is-playing')}
            />
          ) : (
            <ImagePlaceholder label={slide.heading} className="h-full rounded-xl" />
          )}
        </div>
      </div>
    </>
  );

  if (!slide.cta) {
    return (
      <article className={className} data-tone={tone}>
        {frame}
      </article>
    );
  }

  return (
    <Link href={slide.cta.href} className={className} data-tone={tone} {...guard}>
      {frame}
    </Link>
  );
}

function ArtworkSlide({
  slide,
  image,
  first,
  hasControls,
}: {
  slide: Slide;
  image: NonNullable<Slide['image']>;
  first: boolean;
  hasControls: boolean;
}) {
  const guard = useDragClickGuard();
  // Art direction: a separate crop for phones, so only one file is downloaded.
  const common = { alt: image.desktop.alt, sizes: '100vw' };
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, src: image.desktop.src, width: image.desktop.width, height: image.desktop.height });
  const {
    props: { srcSet: mobileSrcSet, ...mobileProps },
  } = getImageProps({ ...common, src: image.mobile.src, width: image.mobile.width, height: image.mobile.height });

  const live = slide.textMode === 'live';
  const className = 'relative block aspect-4/5 md:aspect-12/5';

  const frame = (
    <>
      <picture>
        <source media="(min-width: 768px)" srcSet={desktopSrcSet} />
        <source srcSet={mobileSrcSet} />
        <img
          {...mobileProps}
          alt={live ? '' : image.desktop.alt}
          loading="eager"
          fetchPriority={first ? 'high' : 'low'}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>

      {live ? (
        <>
          {/* A solid scrim keeps the text at 4.5:1 or better over any artwork. */}
          <div
            className="absolute inset-0 bg-linear-to-t from-navy-950/90 via-navy-950/55 to-navy-950/10 md:bg-linear-to-r md:from-navy-950/90 md:via-navy-950/60 md:to-transparent"
            aria-hidden="true"
          />
          <div
            className={cn(
              'on-dark container-page relative flex h-full flex-col justify-end md:justify-center',
              hasControls ? 'pb-20 md:pb-0' : 'pb-10 md:pb-0',
            )}
          >
            <div className="max-w-xl">
              <HeroLine play={first}>
                {first ? (
                  <h1 className="type-display text-white">{slide.heading}</h1>
                ) : (
                  <h2 className="type-display text-white">{slide.heading}</h2>
                )}
              </HeroLine>
              {slide.text ? (
                <HeroLine play={first} delay="0.12s">
                  <p className="type-lead mt-4 text-white/90">{slide.text}</p>
                </HeroLine>
              ) : null}
            </div>
          </div>
        </>
      ) : (
        <h2 className="sr-only">{slide.heading}</h2>
      )}
    </>
  );

  if (!slide.cta) {
    return <div className={className}>{frame}</div>;
  }

  return (
    <Link href={slide.cta.href} className={cn(className, 'cursor-pointer')} {...guard}>
      {frame}
    </Link>
  );
}
