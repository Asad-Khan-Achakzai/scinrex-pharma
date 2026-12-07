/**
 * Launch content source: JSON files in /content, validated with Zod.
 *
 * This is the only code that touches the content files. A headless CMS can
 * replace it later by returning the same `ContentData` shape.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';

import { z } from 'zod';

import {
  aboutPageSchema,
  categorySchema,
  legacyRedirectSchema,
  organizationSchema,
  pageSchema,
  productSchema,
  qualityPageSchema,
  siteSettingsSchema,
  slideSchema,
  type AboutPage,
  type Category,
  type LegacyRedirectEntry,
  type Organization,
  type Page,
  type Product,
  type QualityPage,
  type SiteSettings,
  type Slide,
} from './schemas';

export type ContentData = {
  products: Product[];
  categories: Category[];
  slides: Slide[];
  organizations: Organization[];
  site: SiteSettings;
  pages: {
    about: AboutPage;
    quality: QualityPage;
    'privacy-policy': Page;
    terms: Page;
  };
  legacyRedirects: LegacyRedirectEntry[];
};

export class ContentError extends Error {
  constructor(
    public readonly file: string,
    public readonly details: string,
  ) {
    super(`Invalid content in ${file}\n${details}`);
    this.name = 'ContentError';
  }
}

async function readJson(file: string): Promise<unknown> {
  let raw: string;
  try {
    raw = await fs.readFile(file, 'utf8');
  } catch {
    throw new ContentError(file, 'The file is missing or cannot be read.');
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new ContentError(file, `Not valid JSON: ${(error as Error).message}`);
  }
}

async function parseFile<T extends z.ZodType>(file: string, schema: T, rootDir: string): Promise<z.output<T>> {
  const result = schema.safeParse(await readJson(file));
  if (!result.success) {
    throw new ContentError(path.relative(rootDir, file), z.prettifyError(result.error));
  }
  return result.data;
}

export async function loadContentFromFiles(rootDir: string = process.cwd()): Promise<ContentData> {
  const dir = path.join(rootDir, 'content');
  const at = (...parts: string[]) => path.join(dir, ...parts);

  const productFiles = (await fs.readdir(at('products'))).filter((f) => f.endsWith('.json')).sort();

  const [products, categories, slides, organizations, site, about, quality, privacy, terms, legacyRedirects] =
    await Promise.all([
      Promise.all(productFiles.map((f) => parseFile(at('products', f), productSchema, rootDir))),
      parseFile(at('categories.json'), z.array(categorySchema), rootDir),
      parseFile(at('slides.json'), z.array(slideSchema), rootDir),
      parseFile(at('organizations.json'), z.array(organizationSchema), rootDir),
      parseFile(at('site.json'), siteSettingsSchema, rootDir),
      parseFile(at('pages', 'about.json'), aboutPageSchema, rootDir),
      parseFile(at('pages', 'quality.json'), qualityPageSchema, rootDir),
      parseFile(at('pages', 'privacy-policy.json'), pageSchema, rootDir),
      parseFile(at('pages', 'terms.json'), pageSchema, rootDir),
      parseFile(at('legacy-redirects.json'), z.array(legacyRedirectSchema), rootDir),
    ]);

  return {
    products,
    categories,
    slides,
    organizations,
    site,
    pages: { about, quality, 'privacy-policy': privacy, terms },
    legacyRedirects,
  };
}
