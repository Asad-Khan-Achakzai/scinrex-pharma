/**
 * Security headers applied to every response.
 *
 * Imported by next.config.ts, so it must stay dependency-free and use only
 * erasable TypeScript syntax.
 */

type Header = { key: string; value: string };

const TURNSTILE = 'https://challenges.cloudflare.com';

export function buildContentSecurityPolicy(options: { isDev: boolean; isDeployed: boolean }): string {
  const scriptSrc = ["'self'", "'unsafe-inline'", TURNSTILE];
  const connectSrc = ["'self'"];
  if (options.isDev) {
    // React needs eval for development tooling only; never in production.
    scriptSrc.push("'unsafe-eval'", 'https://va.vercel-scripts.com');
    connectSrc.push('ws:', 'https://va.vercel-scripts.com');
  }

  const directives = [
    "default-src 'self'",
    // Inline scripts are allowed because a nonce-based policy would force
    // every page to render per request instead of being static.
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src ${connectSrc.join(' ')}`,
    `frame-src ${TURNSTILE}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  if (options.isDeployed) directives.push('upgrade-insecure-requests');
  return directives.join('; ');
}

export function buildSecurityHeaders(options: {
  isDev: boolean;
  isDeployed: boolean;
  isProduction: boolean;
  /** "enforce" (default) or "report-only" while a policy change is being trialled. */
  cspMode: 'enforce' | 'report-only';
}): Header[] {
  const headers: Header[] = [
    {
      key: options.cspMode === 'report-only' ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy',
      value: buildContentSecurityPolicy(options),
    },
    { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
    },
  ];
  // Everything except the live site is kept out of search engines.
  if (!options.isProduction) {
    headers.push({ key: 'X-Robots-Tag', value: 'noindex, nofollow' });
  }
  return headers;
}
