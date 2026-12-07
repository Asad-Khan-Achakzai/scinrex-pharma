/**
 * Structured data (JSON-LD) builders (plan Section 12.1).
 *
 * Only facts present in the approved content are emitted. No offers, prices
 * or ratings. Products use the generic `Product` type; supplement- or
 * medicine-specific types are added only once the company has confirmed a
 * product's classification in writing.
 */
import type { Category, Organization, Product, SiteSettings } from '@/lib/content/schemas';

import { absoluteUrl } from './metadata';

type JsonLd = Record<string, unknown>;

const LOGO_PATH = '/images/brand/scinrex-pharma-logo.svg';

function organizationNode(organization: Organization): JsonLd {
  return {
    '@type': 'Organization',
    name: organization.name,
    ...(organization.addressLines.length > 0 ? { address: organization.addressLines.join(' ') } : {}),
  };
}

export function organizationJsonLd(site: SiteSettings): JsonLd {
  const { contact, social } = site;
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': absoluteUrl('/#organization'),
    name: site.name,
    ...(site.legalName ? { legalName: site.legalName } : {}),
    url: absoluteUrl('/'),
    logo: absoluteUrl(LOGO_PATH),
    ...(contact.addressLines.length > 0 ? { address: contact.addressLines.join(' ') } : {}),
    ...(contact.phone ? { telephone: contact.phone } : {}),
    ...(contact.email ? { email: contact.email } : {}),
    ...(social.length > 0 ? { sameAs: social.map((item) => item.url) } : {}),
  };
}

export function websiteJsonLd(site: SiteSettings): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    name: site.name,
    url: absoluteUrl('/'),
    inLanguage: 'en',
    publisher: { '@id': absoluteUrl('/#organization') },
  };
}

export function breadcrumbJsonLd(items: { label: string; href?: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: absoluteUrl(item.href) } : {}),
    })),
  };
}

export function productListJsonLd(name: string, products: Product[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: product.name,
      url: absoluteUrl(`/products/${product.slug}`),
    })),
  };
}

export function productJsonLd(
  product: Product,
  related: { category: Category | null; brand: SiteSettings; manufacturer: Organization | null },
): JsonLd {
  const images = [product.images.primary, ...product.images.gallery].filter((image) => image !== undefined);
  const description = product.seo?.description ?? product.shortDescription;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': absoluteUrl(`/products/${product.slug}#product`),
    name: product.name,
    url: absoluteUrl(`/products/${product.slug}`),
    ...(product.genericName ? { alternateName: product.genericName } : {}),
    ...(description ? { description } : {}),
    ...(images.length > 0 ? { image: images.map((image) => absoluteUrl(image.src)) } : {}),
    ...(related.category ? { category: related.category.name } : {}),
    brand: { '@type': 'Brand', name: related.brand.name },
    ...(related.manufacturer ? { manufacturer: organizationNode(related.manufacturer) } : {}),
  };
}
