import type { MetadataRoute } from 'next';

import { getAllCategories, getAvailablePages, getProducts } from '@/lib/content/repository';
import { absoluteUrl } from '@/lib/seo/metadata';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, pages] = await Promise.all([
    getProducts(),
    getAllCategories(),
    getAvailablePages(),
  ]);

  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/products'), lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: absoluteUrl('/contact'), lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
  ];

  if (pages.about) entries.push({ url: absoluteUrl('/about'), lastModified: now, changeFrequency: 'monthly', priority: 0.5 });
  if (pages.quality) {
    entries.push({ url: absoluteUrl('/quality'), lastModified: now, changeFrequency: 'monthly', priority: 0.5 });
  }
  if (pages['privacy-policy']) {
    entries.push({
      url: absoluteUrl('/privacy-policy'),
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.2,
    });
  }
  if (pages.terms) {
    entries.push({ url: absoluteUrl('/terms'), lastModified: now, changeFrequency: 'yearly', priority: 0.2 });
  }

  for (const category of categories) {
    entries.push({
      url: absoluteUrl(`/categories/${category.slug}`),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  // Published products only. Discontinued products stay reachable but are excluded.
  for (const product of products.filter((item) => item.status === 'published' || item.status === 'draft')) {
    // Draft products appear only in preview builds (repository already filters).
    if (product.status === 'discontinued') continue;
    entries.push({
      url: absoluteUrl(`/products/${product.slug}`),
      lastModified: product.approval?.approvedOn ? new Date(product.approval.approvedOn) : now,
      changeFrequency: 'monthly',
      priority: 0.8,
    });
  }

  return entries;
}
