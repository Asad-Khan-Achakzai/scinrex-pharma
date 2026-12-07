/**
 * The content repository interface: the single way pages and components read
 * content.
 *
 * Every function is asynchronous so that a network-backed source (a headless
 * CMS) can replace the JSON files without changing any call site. To migrate,
 * provide another `loadContent` implementation that returns `ContentData`.
 */
import { cache } from 'react';

import { includeDrafts } from '../config/site';

import { loadContentFromFiles, type ContentData } from './file-loader';
import type { AboutPage, Category, Organization, Page, Product, QualityPage, SiteSettings, Slide } from './schemas';

let memo: Promise<ContentData> | undefined;

/** One read per build; in development the files are re-read so edits show immediately. */
const loadContent = cache(async (): Promise<ContentData> => {
  if (process.env.NODE_ENV === 'development') return loadContentFromFiles();
  memo ??= loadContentFromFiles();
  return memo;
});

function byOrder<T extends { sortOrder?: number; order?: number; name?: string }>(a: T, b: T): number {
  const first = a.sortOrder ?? a.order ?? 100;
  const second = b.sortOrder ?? b.order ?? 100;
  return first - second || (a.name ?? '').localeCompare(b.name ?? '');
}

/**
 * Listed in the catalogue, categories and homepage.
 * A draft stays hidden on the live site unless it is explicitly marked for client review.
 */
function isListed(product: Product): boolean {
  return product.status === 'published' || (product.status === 'draft' && (includeDrafts() || product.clientReview));
}

/** Has a page of its own. Discontinued products keep theirs so printed QR codes never break. */
function hasPage(product: Product): boolean {
  return isListed(product) || product.status === 'discontinued';
}

export type PageKey = keyof ContentData['pages'];

/** Products shown in listings, in display order. */
export async function getProducts(): Promise<Product[]> {
  const { products } = await loadContent();
  return products.filter(isListed).sort(byOrder);
}

/** Every product that has a page, including discontinued ones. */
export async function getProductPages(): Promise<Product[]> {
  const { products } = await loadContent();
  return products.filter(hasPage).sort(byOrder);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getProductPages();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getProductById(id: string): Promise<Product | null> {
  const products = await getProductPages();
  return products.find((p) => p.id === id) ?? null;
}

/**
 * Related products: the product's explicit list; otherwise others in the same
 * category; otherwise any other listed products. Never more than `limit`.
 */
export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const others = (await getProducts()).filter((p) => p.id !== product.id);
  const explicit = product.relatedProductIds
    .map((id) => others.find((p) => p.id === id))
    .filter((p) => p !== undefined);
  if (explicit.length > 0) return explicit.slice(0, limit);
  const sameCategory = others.filter((p) => p.categoryId === product.categoryId);
  if (sameCategory.length > 0) return sameCategory.slice(0, limit);
  return others.slice(0, limit);
}

/** Every category in the content, used to label products. */
export async function getAllCategories(): Promise<Category[]> {
  return (await loadContent()).categories;
}

/** Categories that contain at least one listed product, in display order. */
export async function getCategories(): Promise<Category[]> {
  const [{ categories }, products] = await Promise.all([loadContent(), getProducts()]);
  const used = new Set(products.map((p) => p.categoryId));
  return categories.filter((c) => used.has(c.id)).sort(byOrder);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getAllCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getCategoryById(id: string): Promise<Category | null> {
  const { categories } = await loadContent();
  return categories.find((c) => c.id === id) ?? null;
}

/** Active hero slides in display order. A slide linked to an unlisted product is dropped. */
export async function getSlides(): Promise<Slide[]> {
  const [{ slides }, products] = await Promise.all([loadContent(), getProducts()]);
  const listed = new Set(products.map((p) => p.id));
  return slides.filter((s) => s.active && (!s.productId || listed.has(s.productId))).sort(byOrder);
}

export async function getOrganizationById(id: string | undefined): Promise<Organization | null> {
  if (!id) return null;
  const { organizations } = await loadContent();
  return organizations.find((o) => o.id === id) ?? null;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return (await loadContent()).site;
}

/** Returns `null` for a draft page on the live site. */
export async function getPage(key: 'about'): Promise<AboutPage | null>;
export async function getPage(key: 'quality'): Promise<QualityPage | null>;
export async function getPage(key: 'privacy-policy' | 'terms'): Promise<Page | null>;
export async function getPage(key: PageKey): Promise<AboutPage | QualityPage | Page | null> {
  const page = (await loadContent()).pages[key];
  if (page.status === 'draft' && !includeDrafts()) return null;
  return page;
}

/** Which optional pages exist in this build; used by the navigation, footer and sitemap. */
export async function getAvailablePages(): Promise<Record<PageKey, boolean>> {
  const { pages } = await loadContent();
  const available = (key: PageKey) => pages[key].status === 'published' || includeDrafts();
  return {
    about: available('about'),
    quality: available('quality'),
    'privacy-policy': available('privacy-policy'),
    terms: available('terms'),
  };
}
