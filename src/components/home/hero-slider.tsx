'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';

import { HERO_AUTOPLAY_MS } from '@/lib/motion/tokens';
import { usePrefersReducedMotion } from '@/lib/motion/use-prefers-reduced-motion';
import { cn } from '@/lib/utils/cn';

const arrow =
  'campaign-nav inline-grid place-items-center rounded-full bg-white/92 text-ink shadow-hover ' +
  'transition-[transform,background-color] duration-moderate ease-move hover:scale-105 hover:bg-white active:scale-95';

type HeroSliderProps = {
  /** Accessible name of the carousel. */
  label: string;
  /** One element per slide. The first is rendered as plain static content. */
  children: ReactNode;
};

/**
 * Hero campaign slider (plan Sections 6 and 10.2).
 *
 * - Horizontal slide with native touch dragging on every device.
 * - Autoplay every 7 seconds, only with more than one slide. It pauses on
 *   keyboard focus inside the slider, while a slide is being
 *   dragged, when the tab is hidden and when the slider is off screen.
 *   A manual change restarts the wait, then autoplay continues.
 *   Never runs when reduced motion is requested.
 * - The progress bar on the active dot is the autoplay timer itself (a CSS
 *   animation), so the indicator and the timer always run and pause in step.
 */
export function HeroSlider({ label, children }: HeroSliderProps) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const many = count > 1;

  const reduceMotion = usePrefersReducedMotion();
  const regionRef = useRef<HTMLElement>(null);
  const pointerFocus = useRef(false);
  // Embla's duration is a speed factor, not milliseconds. 18 settles a full
  // slide in about half a second, close to a 0.5s ease without a CSS transition.
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: many,
    active: many,
    align: 'start',
    duration: 18,
    skipSnaps: false,
  });

  const [selected, setSelected] = useState(0);
  const skipReplay = useRef(true);
  const [focused, setFocused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [offScreen, setOffScreen] = useState(false);

  const playing = many && !reduceMotion;
  const running = playing && Boolean(emblaApi) && !focused && !holding && !tabHidden && !offScreen;

  useEffect(() => {
    const root = regionRef.current;
    if (!root) return;
    const groups = [...root.querySelectorAll<HTMLElement>('[data-slide]')];
    // The first slide already carries is-playing in the markup, so its entrance
    // starts with CSS. Later visits replay that entrance as the slide is chosen.
    if (skipReplay.current) {
      skipReplay.current = false;
      return;
    }
    groups.forEach((group, index) => {
      const nodes = group.querySelectorAll<HTMLElement>('.hero-line, .hero-pack');
      if (index === selected) {
        nodes.forEach((node) => {
          node.classList.remove('is-settled', 'is-playing');
          void node.offsetWidth;
          node.classList.add('is-playing');
        });
      } else {
        nodes.forEach((node) => {
          node.classList.remove('is-playing');
          node.classList.add('is-settled');
        });
      }
    });
  }, [selected]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    const onDown = () => setHolding(true);
    const onUp = () => setHolding(false);
    emblaApi.on('select', onSelect);
    emblaApi.on('pointerDown', onDown);
    emblaApi.on('pointerUp', onUp);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('pointerDown', onDown);
      emblaApi.off('pointerUp', onUp);
    };
  }, [emblaApi]);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const region = regionRef.current;
    if (!region || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => setOffScreen(!entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.25 },
    );
    observer.observe(region);
    return () => observer.disconnect();
  }, []);

  const goTo = (index: number) => {
    emblaApi?.scrollTo(index);
  };
  const step = (direction: 1 | -1) => {
    if (direction === 1) emblaApi?.scrollNext();
    else emblaApi?.scrollPrev();
  };

  return (
    <section
      ref={regionRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="relative overflow-hidden"
      onPointerDownCapture={() => {
        pointerFocus.current = true;
      }}
      onFocus={() => {
        // A click focuses the arrow it lands on. That should not freeze autoplay.
        if (pointerFocus.current) {
          pointerFocus.current = false;
          return;
        }
        setFocused(true);
      }}
      onBlur={(event) => {
        pointerFocus.current = false;
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      onKeyDown={(event) => {
        if (!many) return;
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
      }}
    >
      <div ref={emblaRef} className="overflow-hidden">
        {/* Announced politely when the visitor changes slide; silent while autoplay is running. */}
        <div className="flex touch-pan-y" aria-live={playing ? 'off' : 'polite'}>
          {slides.map((slide, index) => (
            <div
              key={index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              inert={many && index !== selected}
              data-slide={index}
              data-active={index === selected ? 'true' : 'false'}
              className="min-w-0 shrink-0 grow-0 basis-full"
            >
              {slide}
            </div>
          ))}
        </div>
      </div>

      {many ? (
        <>
          <button type="button" className={cn(arrow, 'campaign-nav-prev')} aria-label="Previous slide" onClick={() => step(-1)}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" className={cn(arrow, 'campaign-nav-next')} aria-label="Next slide" onClick={() => step(1)}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>

          <div className="campaign-pager">
            {slides.map((_, index) => {
              const active = index === selected;
              return (
                <button
                  key={index}
                  type="button"
                  className="group grid h-11 place-items-center px-1"
                  aria-label={`Show slide ${index + 1} of ${count}`}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => goTo(index)}
                >
                  <span
                    className={cn(
                      'relative block h-1.5 overflow-hidden rounded-full bg-white/45 shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-[width] duration-moderate ease-move',
                      active ? 'w-10' : 'w-5 group-hover:bg-white/75',
                    )}
                  >
                    {active && playing ? (
                      <span
                        key={selected}
                        className="absolute inset-0 origin-left rounded-full bg-white"
                        style={{
                          animation: `slide-progress ${HERO_AUTOPLAY_MS}ms linear forwards`,
                          animationPlayState: running ? 'running' : 'paused',
                        }}
                        onAnimationEnd={() => emblaApi?.scrollNext()}
                      />
                    ) : null}
                    {active && !playing ? <span className="absolute inset-0 rounded-full bg-white" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      ) : null}
    </section>
  );
}
