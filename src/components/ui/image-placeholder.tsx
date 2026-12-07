import { ImageOff } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

/** Neutral stand-in shown when a product has no image or its image fails to load. */
export function ImagePlaceholder({ label, className }: { label: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={`${label}: image not available`}
      className={cn(
        'absolute inset-0 flex flex-col items-center justify-center gap-2 bg-muted p-4 text-center text-muted',
        className,
      )}
    >
      <ImageOff className="size-7" aria-hidden="true" strokeWidth={1.5} />
      <span className="type-label text-sm text-secondary">{label}</span>
    </div>
  );
}
