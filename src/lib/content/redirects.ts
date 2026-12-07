/**
 * Builds the permanent-link redirect rules from the content files.
 *
 * Imported by next.config.ts (where the rules become Vercel CDN redirects),
 * by the content validator and by the QR scripts. It must stay
 * dependency-free and use only erasable TypeScript syntax.
 */
import fs from 'node:fs';
import path from 'node:path';

export type RedirectInput = {
  id: string;
  slug: string;
  previousSlugs: string[];
  status: 'draft' | 'published' | 'discontinued';
  /** A draft the company has asked to show for review. Not a medical approval. */
  clientReview?: boolean;
};

/** A redirect kept for a QR code or link that was printed before this site existed. */
export type LegacyRedirect = {
  /** Exact path on this site, for example "/scinex-d". */
  source: string;
  productId: string;
  note?: string;
};

export type RedirectRule = {
  source: string;
  destination: string;
  permanent: boolean;
};

export const QR_PATH_PREFIX = '/q/';

export function qrPath(id: string): string {
  return `${QR_PATH_PREFIX}${id}`;
}

export function productPath(slug: string): string {
  return `/products/${slug}`;
}

const SAFE_PATH = /^\/[A-Za-z0-9\-._~/]*$/;

export function buildRedirects(
  products: RedirectInput[],
  legacy: LegacyRedirect[],
  options: { includeDrafts: boolean },
): RedirectRule[] {
  const visible = products.filter(
    (p) => options.includeDrafts || p.status !== 'draft' || p.clientReview === true,
  );
  const byId = new Map(visible.map((p) => [p.id, p]));
  const rules: RedirectRule[] = [];

  for (const product of visible) {
    // Temporary (307): the destination follows the product if it is renamed,
    // and browsers do not cache it.
    rules.push({
      source: qrPath(product.id),
      destination: productPath(product.slug),
      permanent: false,
    });
    // Permanent (308): an old product address always forwards to the current one.
    for (const previous of product.previousSlugs) {
      rules.push({
        source: productPath(previous),
        destination: productPath(product.slug),
        permanent: true,
      });
    }
  }

  for (const entry of legacy) {
    const product = byId.get(entry.productId);
    if (!product) continue;
    rules.push({ source: entry.source, destination: productPath(product.slug), permanent: true });
  }

  return rules;
}

/** Problems that would break a printed QR code or create a redirect chain. */
export function findRedirectProblems(
  products: RedirectInput[],
  legacy: LegacyRedirect[],
): string[] {
  const problems: string[] = [];
  const rules = buildRedirects(products, legacy, { includeDrafts: true });
  const livePaths = new Set(products.map((p) => productPath(p.slug)));
  const productIds = new Set(products.map((p) => p.id));
  const seen = new Map<string, string>();

  for (const entry of legacy) {
    if (!SAFE_PATH.test(entry.source)) {
      problems.push(`Legacy redirect source "${entry.source}" must be a plain path on this site.`);
    }
    if (!productIds.has(entry.productId)) {
      problems.push(`Legacy redirect "${entry.source}" points to unknown product ID "${entry.productId}".`);
    }
  }

  for (const rule of rules) {
    // Redirect sources are matched case-insensitively by Next.js.
    const key = rule.source.toLowerCase();
    const existing = seen.get(key);
    if (existing && existing !== rule.destination) {
      problems.push(`Two redirects share the source "${rule.source}".`);
    }
    seen.set(key, rule.destination);
    if (livePaths.has(rule.source)) {
      problems.push(`Redirect source "${rule.source}" is also the address of a current product.`);
    }
    if (rule.source === rule.destination) {
      problems.push(`Redirect "${rule.source}" points to itself.`);
    }
  }

  for (const rule of rules) {
    if (seen.has(rule.destination.toLowerCase())) {
      problems.push(
        `Redirect "${rule.source}" leads to "${rule.destination}", which is itself redirected (chain or loop).`,
      );
    }
  }

  return problems;
}

/** Reads the minimum needed from the raw content files, without validation. */
export function loadRedirectInputs(rootDir: string = process.cwd()): {
  products: RedirectInput[];
  legacy: LegacyRedirect[];
} {
  const productsDir = path.join(rootDir, 'content', 'products');
  const products: RedirectInput[] = fs
    .readdirSync(productsDir)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => {
      const raw = JSON.parse(fs.readFileSync(path.join(productsDir, file), 'utf8')) as Partial<RedirectInput>;
      return {
        id: String(raw.id),
        slug: String(raw.slug),
        previousSlugs: Array.isArray(raw.previousSlugs) ? raw.previousSlugs.map(String) : [],
        status: raw.status === 'published' || raw.status === 'discontinued' ? raw.status : 'draft',
        clientReview: raw.clientReview === true,
      };
    });

  const legacyFile = path.join(rootDir, 'content', 'legacy-redirects.json');
  const legacy: LegacyRedirect[] = fs.existsSync(legacyFile)
    ? (JSON.parse(fs.readFileSync(legacyFile, 'utf8')) as LegacyRedirect[])
    : [];

  return { products, legacy };
}
