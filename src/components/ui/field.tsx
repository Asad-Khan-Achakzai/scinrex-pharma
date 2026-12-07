'use client';

import { ChevronDown, CircleAlert } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

/*
 * Form controls: 48px high, 16px text (so phones do not zoom on focus),
 * label above, helper or error text below.
 */

const control =
  'block w-full rounded-md border border-control bg-surface px-3.5 text-base text-primary ' +
  'placeholder:text-muted transition-colors duration-instant ease-move ' +
  'hover:border-control-hover ' +
  'focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-offset-0 ' +
  'aria-invalid:border-error aria-invalid:hover:border-error ' +
  'disabled:cursor-not-allowed disabled:border-default disabled:bg-muted disabled:text-disabled ' +
  'read-only:border-default read-only:bg-subtle';

type FieldProps = {
  id: string;
  label: string;
  /** Marks the label "(optional)". Required fields carry no mark. */
  optional?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

export function fieldDescribedBy(id: string, options: { hint?: string; error?: string }): string | undefined {
  const ids = [options.error ? `${id}-error` : null, options.hint ? `${id}-hint` : null].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
}

/** Label, control slot, hint and error message for one form field. */
export function Field({ id, label, optional, hint, error, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-primary">
        {label}
        {optional ? <span className="font-normal text-muted"> (optional)</span> : null}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="type-small mt-1.5 text-secondary">
          {hint}
        </p>
      ) : null}
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </div>
  );
}

export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="type-small mt-1.5 flex items-start gap-1.5 font-semibold text-error">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn(control, 'h-12', className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn(control, 'min-h-36 resize-y py-3 leading-normal', className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <div className="relative">
      <select className={cn(control, 'h-12 appearance-none pe-10', className)} {...props}>
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute end-3.5 top-1/2 size-5 -translate-y-1/2 text-secondary"
        aria-hidden="true"
      />
    </div>
  );
}

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  id: string;
  label: ReactNode;
  error?: string;
};

export function Checkbox({ id, label, error, className, ...props }: CheckboxProps) {
  return (
    <div className={className}>
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          className={cn(
            'mt-0.5 size-6 shrink-0 cursor-pointer rounded-sm border border-control accent-blue-600',
            'hover:border-control-hover aria-invalid:outline-2 aria-invalid:outline-error',
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
        <label htmlFor={id} className="type-small cursor-pointer pt-0.5 text-primary">
          {label}
        </label>
      </div>
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </div>
  );
}
