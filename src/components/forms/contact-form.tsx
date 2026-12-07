'use client';

import { useActionState, useEffect, useId, useRef, useState, startTransition } from 'react';

import { submitContact, type ContactActionState } from '@/app/contact/actions';
import { Button, ButtonLink } from '@/components/ui/button';
import { Checkbox, Field, fieldDescribedBy, Input, Select, Textarea } from '@/components/ui/field';
import { Notice } from '@/components/ui/notice';
import {
  emptyContactForm,
  ENQUIRY_TYPES,
  enquiryTypeLabels,
  type ContactFormValues,
} from '@/lib/contact/schema';
import { cn } from '@/lib/utils/cn';

type ProductOption = { id: string; name: string };

type ContactFormProps = {
  products: ProductOption[];
  initialProductId?: string;
};

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
          theme?: 'light' | 'dark';
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';
const initialState: ContactActionState = { status: 'idle' };

export function ContactForm({ products, initialProductId = '' }: ContactFormProps) {
  const formId = useId();
  const summaryRef = useRef<HTMLDivElement>(null);
  const turnstileHost = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const loadedAtRef = useRef(0);
  const siteKey = TURNSTILE_SITE_KEY;

  const [state, formAction, pending] = useActionState(submitContact, initialState);
  const [draft, setDraft] = useState<ContactFormValues>(() => emptyContactForm(initialProductId));
  const [token, setToken] = useState('');

  useEffect(() => {
    loadedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (state.status !== 'idle') summaryRef.current?.focus();
  }, [state]);

  useEffect(() => {
    if (!siteKey || !turnstileHost.current) return;

    let cancelled = false;

    const mount = () => {
      if (cancelled || !turnstileHost.current || !window.turnstile) return;
      if (widgetId.current) window.turnstile.remove(widgetId.current);
      widgetId.current = window.turnstile.render(turnstileHost.current, {
        sitekey: siteKey,
        callback: (value) => setToken(value),
        'expired-callback': () => setToken(''),
        'error-callback': () => setToken(''),
        theme: 'light',
      });
    };

    const existing = document.querySelector<HTMLScriptElement>('script[data-turnstile]');
    if (existing && window.turnstile) {
      mount();
    } else if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.dataset.turnstile = 'true';
      script.onload = mount;
      document.head.appendChild(script);
    } else {
      existing.addEventListener('load', mount);
    }

    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
        widgetId.current = null;
      }
    };
  }, [siteKey]);

  const fieldErrors = state.status === 'error' ? state.fieldErrors : undefined;
  const values = state.status === 'error' ? state.values : draft;

  function update<K extends keyof ContactFormValues>(key: K, value: ContactFormValues[K]) {
    setDraft((previous) => {
      const base = state.status === 'error' ? state.values : previous;
      return { ...base, [key]: value };
    });
  }

  function handleAction(formData: FormData) {
    if (!loadedAtRef.current) loadedAtRef.current = Date.now();
    formData.set('loadedAt', String(loadedAtRef.current));
    formData.set('turnstileToken', token);
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form action={handleAction} className="space-y-5" noValidate>
      {/* Honeypot: hidden from people, filled by many bots. */}
      <div className="absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={`${formId}-company`}>Company</label>
        <input
          id={`${formId}-company`}
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.company}
          onChange={(event) => update('company', event.target.value)}
        />
      </div>

      <div ref={summaryRef} tabIndex={-1} className="outline-none">
        {state.status === 'success' ? (
          <div className="space-y-4">
            <Notice tone="success" title="Message sent" titleAs="h2">
              <p>{state.message}</p>
            </Notice>
            <ButtonLink href="/contact" variant="secondary">
              Send another message
            </ButtonLink>
          </div>
        ) : null}
        {state.status === 'error' ? (
          <Notice tone="error" title="Could not send message" titleAs="h2">
            <p>{state.message}</p>
            {fieldErrors && Object.keys(fieldErrors).length > 0 ? (
              <ul className="mt-2 list-disc ps-5">
                {Object.entries(fieldErrors).map(([key, message]) => (
                  <li key={key}>
                    <a href={`#${formId}-${key}`} className="prose-link font-semibold">
                      {message}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </Notice>
        ) : null}
      </div>

      {state.status !== 'success' ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id={`${formId}-name`} label="Name" error={fieldErrors?.name}>
              <Input
                id={`${formId}-name`}
                name="name"
                autoComplete="name"
                required
                value={values.name}
                aria-invalid={fieldErrors?.name ? true : undefined}
                aria-describedby={fieldDescribedBy(`${formId}-name`, { error: fieldErrors?.name })}
                onChange={(event) => update('name', event.target.value)}
              />
            </Field>
            <Field id={`${formId}-email`} label="Email" error={fieldErrors?.email}>
              <Input
                id={`${formId}-email`}
                name="email"
                type="email"
                autoComplete="email"
                required
                value={values.email}
                aria-invalid={fieldErrors?.email ? true : undefined}
                aria-describedby={fieldDescribedBy(`${formId}-email`, { error: fieldErrors?.email })}
                onChange={(event) => update('email', event.target.value)}
              />
            </Field>
          </div>

          <Field id={`${formId}-phone`} label="Phone" optional error={fieldErrors?.phone}>
            <Input
              id={`${formId}-phone`}
              name="phone"
              type="tel"
              autoComplete="tel"
              value={values.phone}
              aria-invalid={fieldErrors?.phone ? true : undefined}
              aria-describedby={fieldDescribedBy(`${formId}-phone`, { error: fieldErrors?.phone })}
              onChange={(event) => update('phone', event.target.value)}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id={`${formId}-enquiryType`} label="Enquiry type" error={fieldErrors?.enquiryType}>
              <Select
                id={`${formId}-enquiryType`}
                name="enquiryType"
                required
                value={values.enquiryType}
                aria-invalid={fieldErrors?.enquiryType ? true : undefined}
                aria-describedby={fieldDescribedBy(`${formId}-enquiryType`, {
                  error: fieldErrors?.enquiryType,
                })}
                onChange={(event) =>
                  update('enquiryType', event.target.value as ContactFormValues['enquiryType'])
                }
              >
                <option value="">Select an enquiry type</option>
                {ENQUIRY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {enquiryTypeLabels[type]}
                  </option>
                ))}
              </Select>
            </Field>

            <Field id={`${formId}-productId`} label="Product" optional error={fieldErrors?.productId}>
              <Select
                id={`${formId}-productId`}
                name="productId"
                value={values.productId}
                aria-invalid={fieldErrors?.productId ? true : undefined}
                aria-describedby={fieldDescribedBy(`${formId}-productId`, {
                  error: fieldErrors?.productId,
                })}
                onChange={(event) => update('productId', event.target.value)}
              >
                <option value="">No specific product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <Field id={`${formId}-message`} label="Message" error={fieldErrors?.message}>
            <Textarea
              id={`${formId}-message`}
              name="message"
              required
              value={values.message}
              aria-invalid={fieldErrors?.message ? true : undefined}
              aria-describedby={fieldDescribedBy(`${formId}-message`, { error: fieldErrors?.message })}
              onChange={(event) => update('message', event.target.value)}
            />
          </Field>

          <Checkbox
            id={`${formId}-consent`}
            name="consent"
            label="I agree to be contacted about this enquiry. Do not include sensitive medical information."
            checked={values.consent}
            error={fieldErrors?.consent}
            onChange={(event) => update('consent', event.target.checked)}
          />

          {siteKey ? (
            <div>
              <div
                ref={turnstileHost}
                className={cn(fieldErrors?.turnstileToken && 'rounded-md outline-2 outline-error')}
              />
              {fieldErrors?.turnstileToken ? (
                <p id={`${formId}-turnstileToken-error`} className="type-small mt-1.5 font-semibold text-error">
                  {fieldErrors.turnstileToken}
                </p>
              ) : null}
            </div>
          ) : null}

          <Button type="submit" size="lg" loading={pending}>
            Send message
          </Button>
        </>
      ) : null}
    </form>
  );
}
