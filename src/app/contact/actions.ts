'use server';

import { Resend } from 'resend';

import { readContactEnv } from '@/lib/config/env';
import { isProductionBuild } from '@/lib/config/site';
import {
  CONTACT_MIN_DWELL_MS,
  contactFormSchema,
  enquiryTypeLabels,
  type ContactFormValues,
} from '@/lib/contact/schema';
import { getProductById, getProducts } from '@/lib/content/repository';

export type ContactActionState =
  | { status: 'idle' }
  | {
      status: 'error';
      message: string;
      fieldErrors?: Partial<Record<keyof ContactFormValues | 'turnstileToken', string>>;
      values: ContactFormValues;
    }
  | { status: 'success'; message: string };

function valuesFromForm(formData: FormData): ContactFormValues {
  return {
    name: String(formData.get('name') ?? ''),
    email: String(formData.get('email') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    enquiryType: String(formData.get('enquiryType') ?? '') as ContactFormValues['enquiryType'],
    productId: String(formData.get('productId') ?? ''),
    message: String(formData.get('message') ?? ''),
    consent: formData.get('consent') === 'on' || formData.get('consent') === 'true',
    company: String(formData.get('company') ?? ''),
  };
}

async function verifyTurnstile(token: string, secret: string): Promise<boolean> {
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
    });
    if (!response.ok) return false;
    const data = (await response.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

export async function submitContact(
  _previous: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  const values = valuesFromForm(formData);
  const parsed = contactFormSchema.safeParse({
    ...values,
    consent: values.consent ? true : undefined,
    loadedAt: formData.get('loadedAt'),
    turnstileToken: String(formData.get('turnstileToken') ?? ''),
  });

  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof ContactFormValues | 'turnstileToken', string>> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? '') as keyof typeof fieldErrors;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      status: 'error',
      message: 'Please correct the highlighted fields and try again.',
      fieldErrors,
      values,
    };
  }

  const data = parsed.data;

  // Honeypot filled: pretend success so bots stop retrying.
  if (data.company) {
    return { status: 'success', message: 'Thank you. Your message has been sent.' };
  }

  if (Date.now() - data.loadedAt < CONTACT_MIN_DWELL_MS) {
    return {
      status: 'error',
      message: 'Please wait a moment and try again.',
      values,
    };
  }

  if (data.productId) {
    const product = await getProductById(data.productId);
    if (!product) {
      return {
        status: 'error',
        message: 'The selected product is not available.',
        fieldErrors: { productId: 'Choose a product from the list.' },
        values,
      };
    }
  }

  const envResult = readContactEnv();
  const turnstileConfigured = envResult.ok;

  if (turnstileConfigured) {
    const valid = await verifyTurnstile(data.turnstileToken, envResult.env.TURNSTILE_SECRET_KEY);
    if (!valid) {
      return {
        status: 'error',
        message: 'The spam check failed. Please try again.',
        fieldErrors: { turnstileToken: 'Complete the verification and try again.' },
        values,
      };
    }
  } else if (isProductionBuild()) {
    console.error('[contact] Missing delivery credentials on the live site.');
    return {
      status: 'error',
      message:
        'The contact form is temporarily unavailable. Please use the phone, email or WhatsApp details on this page.',
      values,
    };
  }

  const products = await getProducts();
  const productName = data.productId
    ? products.find((product) => product.id === data.productId)?.name
    : undefined;

  const subject = `[Scinrex Pharma] ${enquiryTypeLabels[data.enquiryType]}${
    productName ? ` – ${productName}` : ''
  }`;

  const body = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    data.phone ? `Phone: ${data.phone}` : null,
    `Enquiry type: ${enquiryTypeLabels[data.enquiryType]}`,
    productName ? `Product: ${productName}` : null,
    '',
    'Message:',
    data.message,
  ]
    .filter((line) => line !== null)
    .join('\n');

  if (!envResult.ok) {
    // Preview / local: validate and log without sending. Do not log the message body.
    console.info('[contact] Preview submission accepted (email not sent).', {
      enquiryType: data.enquiryType,
      productId: data.productId || null,
      problems: envResult.problems,
    });
    return {
      status: 'success',
      message:
        'Thank you. Your message was accepted in this preview environment. On the live site it will be emailed to Scinrex Pharma.',
    };
  }

  try {
    const resend = new Resend(envResult.env.RESEND_API_KEY);
    const result = await resend.emails.send({
      from: envResult.env.CONTACT_FROM_EMAIL,
      to: envResult.env.CONTACT_TO_EMAIL,
      replyTo: data.email,
      subject,
      text: body,
    });
    if (result.error) {
      console.error('[contact] Resend error', result.error.name);
      return {
        status: 'error',
        message:
          'Your message could not be sent. Please try again, or use the phone, email or WhatsApp details on this page.',
        values,
      };
    }
  } catch (error) {
    console.error('[contact] Delivery failure', error instanceof Error ? error.name : 'unknown');
    return {
      status: 'error',
      message:
        'Your message could not be sent. Please try again, or use the phone, email or WhatsApp details on this page.',
      values,
    };
  }

  return { status: 'success', message: 'Thank you. Your message has been sent.' };
}
