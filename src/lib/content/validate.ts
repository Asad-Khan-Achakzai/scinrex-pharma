/**
 * Cross-file content checks that a schema alone cannot express.
 * Run before every build (`pnpm content:validate`); any error stops the build.
 */
import { existsSync } from 'node:fs';
import path from 'node:path';

import { productionOriginProblems, PRODUCTION_ORIGIN } from '../config/site';

import { publishProblems } from './approval';
import type { ContentData } from './file-loader';
import { findRedirectProblems, qrPath } from './redirects';
import type { ImageAsset } from './schemas';

export type QrManifestEntry = { id: string; url: string };

export type ValidationResult = { errors: string[]; warnings: string[] };

function duplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return [...repeated];
}

export function validateContent(
  data: ContentData,
  options: {
    rootDir: string;
    production: boolean;
    /** Entries already issued for print. Their encoded URL may never change. */
    qrManifest?: QrManifestEntry[];
  },
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const { products, categories, organizations, slides, site, pages } = data;

  const publicFile = (src: string) => path.join(options.rootDir, 'public', src);
  const checkImage = (image: ImageAsset | undefined, where: string) => {
    if (!image || /^https?:\/\//.test(image.src)) return;
    if (!image.src.startsWith('/images/')) errors.push(`${where}: image paths must start with /images/.`);
    else if (!existsSync(publicFile(image.src))) errors.push(`${where}: image file not found: public${image.src}`);
  };

  /* Identity and permanent links */
  for (const id of duplicates(products.map((p) => p.id))) errors.push(`Product ID "${id}" is used more than once.`);
  for (const slug of duplicates(products.map((p) => p.slug))) errors.push(`Product slug "${slug}" is used more than once.`);
  for (const slug of duplicates(products.flatMap((p) => p.previousSlugs))) {
    errors.push(`Previous slug "${slug}" appears on more than one product. Retired slugs are never reused.`);
  }
  errors.push(...findRedirectProblems(products, data.legacyRedirects));

  for (const entry of options.qrManifest ?? []) {
    const product = products.find((p) => p.id === entry.id);
    if (!product) {
      errors.push(`QR code "${entry.id}" has been issued, but no product has that ID. Issued IDs are permanent.`);
      continue;
    }
    if (product.status === 'draft') {
      errors.push(`${product.slug}: a QR code has been issued, so the product may not return to draft.`);
    }
    if (PRODUCTION_ORIGIN && entry.url !== `${PRODUCTION_ORIGIN}${qrPath(product.id)}`) {
      errors.push(`${product.slug}: the issued QR code encodes ${entry.url}, which no longer matches the site.`);
    }
  }

  /* References */
  const categoryIds = new Set(categories.map((c) => c.id));
  const organizationIds = new Set(organizations.map((o) => o.id));
  const productIds = new Set(products.map((p) => p.id));

  for (const id of duplicates(categories.map((c) => c.id))) errors.push(`Category ID "${id}" is used more than once.`);
  for (const slug of duplicates(categories.map((c) => c.slug))) errors.push(`Category slug "${slug}" is used more than once.`);
  for (const id of duplicates(organizations.map((o) => o.id))) errors.push(`Organisation ID "${id}" is used more than once.`);
  for (const id of duplicates(slides.map((s) => s.id))) errors.push(`Slide ID "${id}" is used more than once.`);

  for (const product of products) {
    const where = `products/${product.slug}`;
    if (!categoryIds.has(product.categoryId)) errors.push(`${where}: unknown category "${product.categoryId}".`);
    for (const orgId of [product.manufacturedById, product.manufacturedForId]) {
      if (orgId && !organizationIds.has(orgId)) errors.push(`${where}: unknown organisation "${orgId}".`);
    }
    if (product.successorId) {
      if (!productIds.has(product.successorId)) errors.push(`${where}: unknown successor "${product.successorId}".`);
      if (product.successorId === product.id) errors.push(`${where}: a product cannot be its own successor.`);
    }
    for (const related of product.relatedProductIds) {
      if (!productIds.has(related)) errors.push(`${where}: unknown related product "${related}".`);
    }
    for (const id of duplicates(product.variants.map((v) => v.id))) {
      errors.push(`${where}: pack variant "${id}" is listed more than once.`);
    }

    checkImage(product.images.primary, where);
    product.images.gallery.forEach((image) => checkImage(image, where));
    checkImage(product.seo?.image, where);
    for (const doc of product.documents) {
      if (!existsSync(publicFile(doc.file))) errors.push(`${where}: document not found: public${doc.file}`);
    }

    /* Approval: nothing leaves draft without a signed-off, unchanged record. */
    const problems = publishProblems(product);
    if (product.status !== 'draft') {
      for (const problem of problems) errors.push(`${where} (${product.status}): ${problem}`);
    } else if (problems.length > 0) {
      warnings.push(`${where} is a draft and is not ready to publish: ${problems.join(' ')}`);
    }
    if (product.status === 'draft' && product.clientReview) {
      warnings.push(`${where} is listed for client review and has not been medically approved.`);
    }

    if ([product.images.primary, ...product.images.gallery].some((image) => image?.provisional)) {
      warnings.push(`${where}: uses provisional images.`);
    }
  }

  for (const category of categories) {
    checkImage(category.image, `categories/${category.slug}`);
  }
  for (const slide of slides) {
    if (slide.productId && !productIds.has(slide.productId)) {
      errors.push(`slides/${slide.id}: unknown product "${slide.productId}".`);
    }
    if (!slide.image && !slide.productId) {
      errors.push(`slides/${slide.id}: a slide needs banner artwork or a linked product.`);
    }
    if (slide.textMode === 'in-artwork' && !slide.image) {
      errors.push(`slides/${slide.id}: text mode "in-artwork" needs banner artwork.`);
    }
    checkImage(slide.image?.desktop, `slides/${slide.id}`);
    checkImage(slide.image?.mobile, `slides/${slide.id}`);
  }

  if (!organizationIds.has(site.organizationId)) {
    errors.push(`site.json: unknown organisation "${site.organizationId}".`);
  }
  const quality = pages.quality;
  if (quality.manufacturerId && !organizationIds.has(quality.manufacturerId)) {
    errors.push(`pages/quality.json: unknown organisation "${quality.manufacturerId}".`);
  }
  for (const certification of quality.certifications) {
    if (!organizationIds.has(certification.holderId)) {
      errors.push(`pages/quality.json: unknown certificate holder "${certification.holderId}".`);
    }
    checkImage(certification.image, 'pages/quality.json');
  }

  /* Live-site requirements */
  if (options.production) {
    for (const problem of productionOriginProblems(PRODUCTION_ORIGIN)) {
      errors.push(`Production build: ${problem}`);
    }
    if (!products.some((p) => p.status === 'published')) {
      warnings.push(
        products.some((p) => p.status === 'draft' && p.clientReview)
          ? 'Production build: no product is published. Drafts marked for client review are listed and are not medically approved.'
          : 'Production build: no product is published, so the catalogue will be empty.',
      );
    }
  }

  for (const [key, page] of Object.entries(pages)) {
    if (page.status === 'draft') warnings.push(`pages/${key} is a draft and will not appear on the live site.`);
  }

  return { errors, warnings };
}
