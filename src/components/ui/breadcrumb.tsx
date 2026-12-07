import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { cn } from '@/lib/utils/cn';

export type Crumb = { label: string; href?: string };

/** Breadcrumb trail. The last item is the current page and is not a link. */
export function Breadcrumb({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="type-small flex flex-wrap items-center gap-x-1 text-secondary">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="inline-flex items-center gap-x-1">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center underline-offset-4 transition-colors duration-instant hover:text-brand hover:underline md:min-h-8"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={cn('inline-flex min-h-11 items-center md:min-h-8', last && 'font-semibold text-primary')}
                  aria-current={last ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
              {!last ? <ChevronRight className="size-4 text-neutral-400" aria-hidden="true" /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
