/**
 * Environment variables used at runtime.
 *
 * Contact secrets are validated when the form is submitted, not at module
 * load, so a preview deployment without mail credentials still serves pages.
 */
import { z } from 'zod';

const contactEnvSchema = z.object({
  RESEND_API_KEY: z.string().min(1),
  CONTACT_TO_EMAIL: z.email(),
  CONTACT_FROM_EMAIL: z.email(),
  TURNSTILE_SECRET_KEY: z.string().min(1),
});

export type ContactEnv = z.infer<typeof contactEnvSchema>;

/** Public Turnstile site key. Empty string means the widget is not rendered. */
export function getTurnstileSiteKey(): string {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';
}

/**
 * Returns the contact delivery credentials, or the reasons they are missing.
 * Preview and local builds may run without them; the form then keeps the
 * visitor's text and shows alternative contact methods.
 */
export function readContactEnv():
  | { ok: true; env: ContactEnv }
  | { ok: false; problems: string[] } {
  const result = contactEnvSchema.safeParse({
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
    CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
  });
  if (result.success) return { ok: true, env: result.data };
  return {
    ok: false,
    problems: result.error.issues.map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`),
  };
}
