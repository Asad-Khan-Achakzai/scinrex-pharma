import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type Tone = 'info' | 'warning' | 'success' | 'error';

const tones: Record<Tone, { box: string; icon: string; Icon: typeof Info }> = {
  info: { box: 'border-blue-200 bg-brand-soft', icon: 'text-brand', Icon: Info },
  warning: { box: 'border-warning/40 bg-warning-soft', icon: 'text-warning', Icon: TriangleAlert },
  success: { box: 'border-success/40 bg-success-soft', icon: 'text-success', Icon: CircleCheck },
  error: { box: 'border-error/40 bg-error-soft', icon: 'text-error', Icon: CircleAlert },
};

type NoticeProps = {
  tone?: Tone;
  title?: ReactNode;
  /** Heading element for the title, chosen to fit the page outline. */
  titleAs?: 'h2' | 'h3' | 'h4' | 'p';
  children?: ReactNode;
  className?: string;
  role?: 'status' | 'alert' | 'note';
  id?: string;
  tabIndex?: number;
};

/**
 * A message set apart from the page. Meaning is carried by the icon, the
 * heading and the border, never by colour alone.
 */
export function Notice({ tone = 'info', title, titleAs: Title = 'p', children, className, ...props }: NoticeProps) {
  const { box, icon, Icon } = tones[tone];
  return (
    <div className={cn('flex gap-3 rounded-lg border p-4 md:p-5', box, className)} {...props}>
      <Icon className={cn('mt-0.5 size-5 shrink-0', icon)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title ? <Title className="font-heading text-base font-semibold text-primary">{title}</Title> : null}
        {children ? <div className={cn('type-small text-primary', title ? 'mt-1' : null)}>{children}</div> : null}
      </div>
    </div>
  );
}
