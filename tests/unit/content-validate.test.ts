import { describe, expect, it } from 'vitest';

import { loadContentFromFiles } from '@/lib/content/file-loader';
import { validateContent } from '@/lib/content/validate';

describe('content validation', () => {
  it('loads and validates the repository content in preview mode', async () => {
    const data = await loadContentFromFiles(process.cwd());
    const result = validateContent(data, { rootDir: process.cwd(), production: false });
    expect(result.errors).toEqual([]);
    expect(data.products.length).toBeGreaterThanOrEqual(3);
  });

  it('requires approval and non-provisional images before production publish', async () => {
    const data = await loadContentFromFiles(process.cwd());
    const published = {
      ...data,
      products: data.products.map((product) => ({ ...product, status: 'published' as const })),
    };
    const result = validateContent(published, { rootDir: process.cwd(), production: true });
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
