'use client';

import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

/** Informational chip, 32px high. Not interactive. */
export function InfoChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'type-label inline-flex min-h-8 items-center gap-1.5 rounded-sm bg-muted px-3 text-sm text-primary',
        className,
      )}
    >
      {children}
    </span>
  );
}

type FilterChipProps = Omit<ComponentProps<'button'>, 'type'> & { selected: boolean };

/** Toggle chip for filters: 40px high, with the touch area extended to 44px. */
export function FilterChip({ selected, className, children, ...props }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'type-label relative inline-flex min-h-10 shrink-0 items-center rounded-sm border px-4 text-sm whitespace-nowrap',
        'after:absolute after:inset-x-0 after:-inset-y-0.5',
        'transition-colors duration-instant ease-move',
        selected
          ? 'border-brand bg-brand text-on-brand'
          : 'border-strong bg-surface text-primary hover:border-control-hover hover:bg-subtle active:bg-muted',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
