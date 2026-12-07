/**
 * Site-level constants.
 *
 * This file is imported by next.config.ts and by the QR scripts, so it must
 * stay dependency-free and use only erasable TypeScript syntax.
 */

/**
 * The canonical production origin, for example "https://www.example.com".
 *
 * Read from PRODUCTION_ORIGIN so the live domain is set in the host
 * environment, not in source. Printed QR codes encode this value, so the
 * production value must stay the same once packs are printed.
 *
 * While it is unset, production builds and QR release refuse to run.
 */
export const PRODUCTION_ORIGIN: string | null = process.env.PRODUCTION_ORIGIN?.trim() || null;

export const SITE_NAME = 'Scinrex Pharma';

/** True for the live site: a Vercel production deployment, or SITE_ENV=production elsewhere. */
export function isProductionBuild(): boolean {
  return process.env.VERCEL_ENV === 'production' || process.env.SITE_ENV === 'production';
}

/** Draft products and pages are visible everywhere except the live site. */
export function includeDrafts(): boolean {
  return !isProductionBuild();
}

/** Origin used for absolute URLs (canonical links, sitemap, structured data). */
export function getSiteOrigin(): string {
  if (PRODUCTION_ORIGIN) return PRODUCTION_ORIGIN;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return `http://localhost:${process.env.PORT ?? '3000'}`;
}

/**
 * Returns the reasons an origin may not be used for the live site or for a
 * printed QR code. An empty list means the origin is acceptable.
 */
export function productionOriginProblems(origin: string | null): string[] {
  if (!origin) return ['PRODUCTION_ORIGIN is not set (src/lib/config/site.ts).'];
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return [`"${origin}" is not a valid URL.`];
  }
  const problems: string[] = [];
  const host = url.hostname.toLowerCase();
  if (url.protocol !== 'https:') problems.push('The origin must use https.');
  if (url.origin !== origin) {
    problems.push('The origin must not contain a path, query, port 443, or trailing slash.');
  }
  if (host === 'localhost' || host.endsWith('.localhost') || /^[\d.]+$/.test(host) || host.includes(':')) {
    problems.push('The origin must not be localhost or an IP address.');
  }
  if (host.endsWith('.vercel.app')) problems.push('The origin must not be a vercel.app host.');
  if (/\.(invalid|example|test|local|internal)$/.test(host)) {
    problems.push('The origin must not use a reserved or internal top-level domain.');
  }
  if (!host.includes('.')) problems.push('The origin must be a fully qualified domain name.');
  return problems;
}
