/**
 * Shared contact-form schema. The browser and the server action validate
 * against the same rules.
 */
import { z } from 'zod';

import { productIdSchema } from '@/lib/content/schemas';

export const ENQUIRY_TYPES = [
  'general',
  'product',
  'healthcare-professional',
  'distribution',
] as const;

export const enquiryTypeLabels: Record<(typeof ENQUIRY_TYPES)[number], string> = {
  general: 'General enquiry',
  product: 'Product information',
  'healthcare-professional': 'Healthcare professional',
  distribution: 'Distribution',
};

const stripped = z
  .string()
  .transform((value) => value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim());

export const contactFormSchema = z.object({
  name: stripped.pipe(z.string().min(2, 'Enter your name.').max(100, 'Name is too long.')),
  email: stripped.pipe(z.email('Enter a valid email address.').max(200)),
  phone: stripped
    .pipe(z.string().max(40, 'Phone number is too long.'))
    .transform((value) => value || undefined)
    .optional(),
  enquiryType: z.enum(ENQUIRY_TYPES, {
    message: 'Choose an enquiry type.',
  }),
  productId: stripped
    .transform((value) => value || undefined)
    .pipe(productIdSchema.optional())
    .optional(),
  message: stripped.pipe(
    z.string().min(10, 'Enter a message of at least 10 characters.').max(4000, 'Message is too long.'),
  ),
  consent: z.literal(true, {
    message: 'Please confirm you agree to be contacted.',
  }),
  /** Honeypot: must stay empty. */
  company: z.string().max(0).optional().default(''),
  /** Milliseconds between page load and submit; rejects instant bots. */
  loadedAt: z.coerce.number().int().positive(),
  turnstileToken: z.string().optional().default(''),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
export type ContactFormValues = {
  name: string;
  email: string;
  phone: string;
  enquiryType: (typeof ENQUIRY_TYPES)[number] | '';
  productId: string;
  message: string;
  consent: boolean;
  company: string;
};

export const emptyContactForm = (productId = ''): ContactFormValues => ({
  name: '',
  email: '',
  phone: '',
  enquiryType: productId ? 'product' : '',
  productId,
  message: '',
  consent: false,
  company: '',
});

/** Minimum time a visitor must spend on the page before submitting. */
export const CONTACT_MIN_DWELL_MS = 3_000;
