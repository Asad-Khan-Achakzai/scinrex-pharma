'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import { CategoryIcon } from '@/components/ui/category-icon';
import type { Category, CategoryIcon as CategoryIconName } from '@/lib/content/schemas';

type Tone = {
  from: string;
  to: string;
  accent: string;
  ink: string;
};

const tones: Record<string, Tone> = {
  'womens-health': { from: '#fde8f0', to: '#f4b7cb', accent: '#c45b86', ink: '#8d3058' },
  'vitamins-supplements': { from: '#e7f6fc', to: '#b9e3f6', accent: '#29abe2', ink: '#1b6f96' },
  'digestive-health': { from: '#eef6e8', to: '#c9e2b8', accent: '#7da86a', ink: '#3f6b38' },
  'bone-joint': { from: '#f6f1e8', to: '#e4d3b8', accent: '#c4a574', ink: '#7a5b32' },
  'childrens-health': { from: '#fff1e4', to: '#f8d0b0', accent: '#e09a6a', ink: '#9a5a32' },
  immunity: { from: '#e8eefb', to: '#c5d2f2', accent: '#21409a', ink: '#21409a' },
  'nervous-system': { from: '#e8f3fb', to: '#b7d4ef', accent: '#3d7eb5', ink: '#16356e' },
  'daily-wellness': { from: '#fff6dc', to: '#ffe1a0', accent: '#e2b34d', ink: '#8a6414' },
};

const fallback: Tone = { from: '#eef2fb', to: '#d5def3', accent: '#21409a', ink: '#21409a' };

function CategoryVisual({ id, icon }: { id: string; icon: CategoryIconName }) {
  const tone = tones[id] ?? fallback;
  return (
    <span
      className="relative grid aspect-square place-items-center overflow-hidden rounded-[1.35rem]"
      style={{ background: `linear-gradient(165deg, ${tone.from}, ${tone.to})` }}
    >
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 160 160" aria-hidden="true">
        <CategoryMotif id={id} accent={tone.accent} />
      </svg>
      <span className="relative" style={{ color: tone.ink }}>
        <CategoryIcon name={icon} className="size-14" />
      </span>
    </span>
  );
}

function CategoryMotif({ id, accent }: { id: string; accent: string }) {
  const wash = { fill: accent, opacity: 0.28 };
  const line = { fill: 'none' as const, stroke: accent, strokeWidth: 4, strokeLinecap: 'round' as const, opacity: 0.45 };

  switch (id) {
    case 'womens-health':
      return <path d="M118 20c18 8 26 26 16 40-12 6-26-4-32-16 8-6 12-16 16-24z" {...wash} />;
    case 'vitamins-supplements':
      return (
        <>
          <circle cx="126" cy="34" r="12" {...wash} />
          <path d="M126 26v16M118 34h16" {...line} />
        </>
      );
    case 'digestive-health':
      return (
        <>
          <path d="M118 22c16 10 24 28 14 46-10 6-24-2-28-14 8-6 12-16 14-32z" {...wash} />
          <path d="M124 34c0 16-2 28-10 40" {...line} />
        </>
      );
    case 'bone-joint':
      return (
        <>
          <circle cx="36" cy="122" r="9" {...wash} />
          <circle cx="72" cy="122" r="9" {...wash} />
          <rect x="42" y="116" width="24" height="12" rx="6" {...wash} />
        </>
      );
    case 'childrens-health':
      return <path d="M124 24l4 12h12l-10 8 4 12-10-7-10 7 4-12-10-8h12z" {...wash} />;
    case 'immunity':
      return <path d="M126 22l18 8v16c0 14-8 22-18 26-10-4-18-12-18-26V30z" {...wash} />;
    case 'nervous-system':
      return (
        <>
          <path d="M18 128c16-16 28-16 40-4s22 6 36-12 24-4 40-16" {...line} />
          <circle cx="40" cy="116" r="4" {...wash} />
          <circle cx="78" cy="108" r="4" {...wash} />
          <circle cx="116" cy="96" r="4" {...wash} />
        </>
      );
    default:
      return (
        <>
          <circle cx="128" cy="32" r="16" {...wash} />
          <path d="M128 12v8M128 44v8M108 32h8M140 32h8" {...line} />
        </>
      );
  }
}

type CategoryRailProps = {
  heading: ReactNode;
  categories: Category[];
  counts: Record<string, number>;
};

function readVisible(el: HTMLElement): number {
  const raw = getComputedStyle(el).getPropertyValue('--category-visible').trim();
  const count = Number.parseInt(raw, 10);
  return Number.isFinite(count) && count > 0 ? count : 1;
}

export function CategoryRail({ heading, categories, counts }: CategoryRailProps) {
  const windowRef = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(2);
  const maxRef = useRef(Math.max(0, categories.length - 2));
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [maxIndex, setMaxIndex] = useState(() => Math.max(0, categories.length - 2));

  const measure = useCallback(() => {
    const el = windowRef.current;
    if (!el) return;
    const visible = readVisible(el);
    const max = Math.max(0, categories.length - visible);
    visibleRef.current = visible;
    maxRef.current = max;
    setMaxIndex(max);
    setIndex((current) => Math.min(current, max));
  }, [categories.length]);

  useLayoutEffect(() => {
    measure();
    const el = windowRef.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  const step = (direction: -1 | 1) => {
    setIndex((current) => Math.max(0, Math.min(maxRef.current, current + direction * visibleRef.current)));
  };

  const arrow =
    'grid size-11 place-items-center rounded-full bg-brand text-on-brand shadow-resting transition duration-moderate ease-move hover:bg-brand-hover disabled:bg-neutral-200 disabled:text-neutral-500 disabled:shadow-none';

  return (
    <div>
      <div className="flex items-end justify-between gap-6">
        <div className="min-w-0 flex-1">{heading}</div>
        <div className="mb-1 flex shrink-0 gap-2">
          <button type="button" className={arrow} aria-label="Previous categories" disabled={index <= 0} onClick={() => step(-1)}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" className={arrow} aria-label="Next categories" disabled={index >= maxIndex} onClick={() => step(1)}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="category-frame mt-10">
        <div
          ref={windowRef}
          className="category-window"
          style={{ '--category-index': index } as CSSProperties}
          onPointerDown={(event) => {
            if (event.pointerType === 'mouse' && event.button !== 0) return;
            drag.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerUp={(event) => {
            const start = drag.current;
            drag.current = null;
            if (!start) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy)) return;
            step(dx < 0 ? 1 : -1);
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          <ul className="category-track">
            {categories.map((category) => {
              const count = counts[category.id] ?? 0;
              return (
                <li key={category.id} className="category-card">
                  <Link
                    href={`/categories/${category.slug}`}
                    className="group block rounded-md text-center focus-visible:outline-offset-[-2px]"
                  >
                    <span className="block transition duration-moderate ease-move group-hover:-translate-y-1">
                      <CategoryVisual id={category.id} icon={category.icon} />
                    </span>
                    <span className="mt-4 block min-h-12 font-heading text-[0.95rem] font-semibold leading-snug text-primary group-hover:text-brand">
                      {category.name}
                    </span>
                    <span className="mt-1 block text-sm text-secondary">
                      {count > 0 ? `${count} ${count === 1 ? 'product' : 'products'}` : 'No products yet'}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
