import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type SectionHeadingProps = {
  title: string;
  /** Short uppercase label above the title. Non-essential text only. */
  overline?: string;
  description?: ReactNode;
  id?: string;
  align?: 'start' | 'center';
  tone?: 'default' | 'inverse';
  className?: string;
};

/** Standard H2 block for a page section. */
export function SectionHeading({
  title,
  overline,
  description,
  id,
  align = 'start',
  tone = 'default',
  className,
}: SectionHeadingProps) {
  const inverse = tone === 'inverse';
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {overline ? (
        <p className={cn('type-caption mb-3', inverse ? 'text-accent' : 'text-accent-strong')}>{overline}</p>
      ) : null}
      <h2 id={id} className={cn('type-h2', inverse ? 'text-white' : 'text-primary')}>
        {title}
      </h2>
      {description ? (
        <p className={cn('type-lead mt-4', inverse ? 'text-on-inverse-muted' : 'text-secondary')}>{description}</p>
      ) : null}
    </div>
  );
}
