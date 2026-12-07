import { ClipboardList } from 'lucide-react';
import type { ReactNode } from 'react';

import { isProductionBuild } from '@/lib/config/site';
import { cn } from '@/lib/utils/cn';

/**
 * Marks a place where company-supplied content is still missing.
 * Rendered in preview builds only; on the live site the section is simply absent.
 */
export function PendingContent({ children, className }: { children: ReactNode; className?: string }) {
  if (isProductionBuild()) return null;
  return (
    <div
      role="note"
      data-print="hide"
      className={cn(
        'type-small flex items-start gap-2.5 rounded-md border border-dashed border-control bg-subtle px-4 py-3 text-secondary',
        className,
      )}
    >
      <ClipboardList className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>
        <span className="font-semibold text-primary">Awaiting company content. </span>
        {children}
      </p>
    </div>
  );
}
