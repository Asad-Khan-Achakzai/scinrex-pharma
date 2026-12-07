import type { Metadata } from 'next';

import { getSiteOrigin, isProductionBuild, SITE_NAME } from '@/lib/config/site';
import type { ImageAsset } from '@/lib/content/schemas';

/** Absolute URL on the canonical host for a path on this site. */
export function absoluteUrl(path: string): string {
  return new URL(path, getSiteOrigin()).toString();
}

type PageMetadataInput = {
  /** Page title without the brand; the root layout appends " | Scinrex Pharma". */
  title: string;
  /** Approved text only. Omitted when the company has not supplied one. */
  description?: string;
  /** Canonical path, for example "/products/nervixa". */
  path: string;
  image?: ImageAsset;
  /** Keeps the page reachable but out of search results (discontinued products, utility pages). */
  noindex?: boolean;
  /** Use the title exactly as given, without the brand suffix. */
  absoluteTitle?: boolean;
};

/**
 * Metadata for one page: title, description, canonical URL and social cards.
 * Every non-production build is noindex regardless of the page setting.
 */
export function buildMetadata({
  title,
  description,
  path,
  image,
  noindex = false,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const index = isProductionBuild() && !noindex;
  const socialTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const images = image
    ? [{ url: image.src, width: image.width, height: image.height, alt: image.alt }]
    : undefined;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en',
      title: socialTitle,
      description,
      url: path,
      // Without a page image, the site default (src/app/opengraph-image.tsx) applies.
      ...(images ? { images } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      ...(images ? { images: images.map((item) => item.url) } : {}),
    },
  };
}
