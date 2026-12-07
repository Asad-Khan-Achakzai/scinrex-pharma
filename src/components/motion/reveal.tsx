'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Position among siblings. Each step waits 80ms. */
  index?: number;
  /** Shorter travel for product information. */
  quiet?: boolean;
  /** Rise plus a scale from 0.94. Used for product cards. */
  card?: boolean;
};

const listeners = new Map<Element, () => void>();
let observer: IntersectionObserver | null = null;

function watch(element: Element, onShow: () => void) {
  if (typeof IntersectionObserver === 'undefined') {
    onShow();
    return () => {};
  }
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          listeners.get(entry.target)?.();
          observer?.unobserve(entry.target);
          listeners.delete(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
  }
  listeners.set(element, onShow);
  observer.observe(element);
  return () => {
    listeners.delete(element);
    observer?.unobserve(element);
  };
}

/**
 * One-shot rise as the element enters the viewport. It does not replay.
 * Without JavaScript the content stays visible.
 */
export function Reveal({ children, className, index = 0, quiet = false, card = false }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.classList.add('is-shown');
      return;
    }
    return watch(element, () => element.classList.add('is-shown'));
  }, []);

  return (
    <div className={cn('h-full', className)}>
      <div
        ref={ref}
        className={cn('reveal-target h-full', quiet && 'is-quiet', card && 'is-card')}
        style={{ '--stagger': `${Math.min(index, 6) * 80}ms` } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
