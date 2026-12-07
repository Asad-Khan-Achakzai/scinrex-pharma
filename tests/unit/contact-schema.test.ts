import { describe, expect, it } from 'vitest';

import { contactFormSchema } from '@/lib/contact/schema';

describe('contactFormSchema', () => {
  it('accepts a valid submission', () => {
    const result = contactFormSchema.safeParse({
      name: 'Ayesha Khan',
      email: 'ayesha@example.com',
      phone: '',
      enquiryType: 'product',
      productId: 'm9c3x',
      message: 'Please share the composition table for Nervixa.',
      consent: true,
      company: '',
      loadedAt: Date.now() - 5_000,
      turnstileToken: 'token',
    });
    expect(result.success).toBe(true);
  });

  it('rejects a honeypot fill and short messages', () => {
    const honeypot = contactFormSchema.safeParse({
      name: 'Bot',
      email: 'bot@example.com',
      enquiryType: 'general',
      message: 'Hello there friend',
      consent: true,
      company: 'Acme Spam',
      loadedAt: Date.now(),
    });
    expect(honeypot.success).toBe(false);

    const short = contactFormSchema.safeParse({
      name: 'A',
      email: 'not-an-email',
      enquiryType: 'general',
      message: 'Hi',
      consent: false,
      company: '',
      loadedAt: Date.now(),
    });
    expect(short.success).toBe(false);
  });
});
