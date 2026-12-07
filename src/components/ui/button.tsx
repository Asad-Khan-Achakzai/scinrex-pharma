'use client';

import Link from 'next/link';
import { LoaderCircle } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse' | 'inverse-outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'type-label relative inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-center select-none ' +
  'transition-[color,background-color,border-color,box-shadow,transform] duration-moderate ease-move ' +
  'active:scale-[0.98] ' +
  'disabled:cursor-not-allowed aria-disabled:cursor-not-allowed';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-on-brand shadow-resting hover:bg-brand-hover hover:shadow-hover active:bg-brand-pressed active:shadow-none ' +
    'disabled:bg-disabled disabled:text-disabled',
  secondary:
    'border border-brand bg-surface text-brand hover:bg-brand-soft active:bg-brand-soft-pressed ' +
    'disabled:border-strong disabled:bg-surface disabled:text-disabled',
  ghost:
    'text-brand hover:bg-brand-soft active:bg-brand-soft-pressed disabled:bg-transparent disabled:text-disabled',
  inverse: 'bg-white text-brand hover:bg-blue-50 active:bg-blue-100',
  'inverse-outline': 'border border-white/50 text-white hover:bg-white/10 active:bg-white/20',
};

/** Heights 36 / 44 / 52px; horizontal padding 16 / 20 / 28px. */
const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-4 text-sm',
  md: 'min-h-11 px-5 text-[0.9375rem]',
  lg: 'min-h-13 px-7 text-base',
};

export function buttonClasses(options?: { variant?: ButtonVariant; size?: ButtonSize; className?: string }): string {
  return cn(base, variants[options?.variant ?? 'primary'], sizes[options?.size ?? 'md'], options?.className);
}

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner, keeps the width and blocks repeat presses. */
  loading?: boolean;
};

export function Button({
  variant,
  size,
  loading = false,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      {...props}
      onClick={loading ? (event) => event.preventDefault() : props.onClick}
    >
      <span className={cn('inline-flex items-center gap-2', loading && 'opacity-0')}>{children}</span>
      {loading ? (
        <span className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <LoaderCircle className="size-5 animate-[spin_0.8s_linear_infinite]" />
        </span>
      ) : null}
    </button>
  );
}

type ButtonLinkProps = {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
  /** Opens in a new tab without leaking the opener. Implied for http(s) links. */
  external?: boolean;
  download?: boolean | string;
  'aria-label'?: string;
};

/** A link styled as a button. Internal paths use client-side navigation. */
export function ButtonLink({ href, variant, size, className, children, external, download, ...props }: ButtonLinkProps) {
  const classes = buttonClasses({ variant, size, className });
  const isInternalPage = href.startsWith('/') && !external && !download && !/\.[a-z0-9]+$/i.test(href);

  if (isInternalPage) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  const newTab = external ?? /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      className={classes}
      download={download}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
      {...props}
    >
      {children}
    </a>
  );
}
