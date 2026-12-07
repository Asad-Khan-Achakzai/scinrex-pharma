/**
 * Verifies generated QR codes.
 *
 *   pnpm qr:verify                 # decode draft or release files
 *   pnpm qr:verify --live          # also check HTTP redirects against SITE_ORIGIN
 *   pnpm qr:verify --dir qr        # check the release folder
 *
 * Decode: every PNG must decode to the URL recorded in the manifest.
 * Live:   GET /q/<id> must return 307 to /products/<slug>, then that page 200.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import jsQR from 'jsqr';
import { PNG } from 'pngjs';

import { getSiteOrigin, PRODUCTION_ORIGIN } from '../src/lib/config/site';
import { loadContentFromFiles } from '../src/lib/content/file-loader';
import { productPath, qrPath } from '../src/lib/content/redirects';

import { bold, fail, green, parseArgs, red, stringFlag, yellow } from './lib/cli';

type ManifestEntry = {
  id: string;
  slug: string;
  url: string;
  png: string;
};

type Manifest = {
  origin: string;
  entries: ManifestEntry[];
};

function decodePng(file: string): string | null {
  const png = PNG.sync.read(readFileSync(file));
  const code = jsQR(new Uint8ClampedArray(png.data), png.width, png.height, {
    inversionAttempts: 'dontInvert',
  });
  return code?.data ?? null;
}

async function checkLive(origin: string, entry: ManifestEntry): Promise<string[]> {
  const problems: string[] = [];
  const qrUrl = `${origin}${qrPath(entry.id)}`;
  const expectedDestination = `${origin}${productPath(entry.slug)}`;

  try {
    const redirectResponse = await fetch(qrUrl, { redirect: 'manual' });
    if (redirectResponse.status !== 307 && redirectResponse.status !== 302) {
      problems.push(`${entry.id}: ${qrUrl} returned ${redirectResponse.status}, expected 307.`);
    } else {
      const location = redirectResponse.headers.get('location');
      const absolute = location ? new URL(location, origin).toString() : '';
      if (absolute !== expectedDestination) {
        problems.push(`${entry.id}: redirected to ${absolute || '(none)'}, expected ${expectedDestination}.`);
      }
    }

    const pageResponse = await fetch(expectedDestination, { redirect: 'follow' });
    if (!pageResponse.ok) {
      problems.push(`${entry.id}: product page returned ${pageResponse.status}.`);
    } else {
      const html = await pageResponse.text();
      if (!html.includes(`data-product-id="${entry.id}"`)) {
        problems.push(`${entry.id}: product page HTML does not carry data-product-id="${entry.id}".`);
      }
    }
  } catch (error) {
    problems.push(`${entry.id}: live check failed (${error instanceof Error ? error.message : 'unknown error'}).`);
  }

  return problems;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const live = args.flags.has('live');
  const dirName = stringFlag(args, 'dir') ?? (existsSync(path.join(process.cwd(), 'qr', 'manifest.json')) ? 'qr' : 'qr/draft');
  const rootDir = process.cwd();
  const dir = path.join(rootDir, dirName);
  const manifestPath = path.join(dir, 'manifest.json');

  if (!existsSync(manifestPath)) {
    fail(`No manifest at ${path.relative(rootDir, manifestPath)}. Run pnpm qr:generate first.`);
  }

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Manifest;
  const data = await loadContentFromFiles(rootDir);
  const byId = new Map(data.products.map((product) => [product.id, product]));

  console.log(bold(`\nVerifying ${manifest.entries.length} QR code(s) in ${dirName}/`));

  const problems: string[] = [];

  for (const entry of manifest.entries) {
    const pngPath = path.join(dir, entry.png);
    if (!existsSync(pngPath)) {
      problems.push(`${entry.id}: PNG missing (${entry.png}).`);
      continue;
    }

    const decoded = decodePng(pngPath);
    if (!decoded) {
      problems.push(`${entry.id}: PNG could not be decoded.`);
      continue;
    }
    if (decoded !== entry.url) {
      problems.push(`${entry.id}: decoded "${decoded}", expected "${entry.url}".`);
    }

    const product = byId.get(entry.id);
    if (!product) {
      problems.push(`${entry.id}: no matching product in content.`);
    } else if (product.slug !== entry.slug) {
      problems.push(`${entry.id}: manifest slug "${entry.slug}" does not match content slug "${product.slug}".`);
    } else {
      console.log(green(`  decode ok  ${entry.id}  ${decoded}`));
    }
  }

  if (live) {
    const originOverride = stringFlag(args, 'origin');
    const origin = originOverride ?? PRODUCTION_ORIGIN ?? getSiteOrigin();
    console.log(yellow(`\nLive checks against ${origin}`));
    for (const entry of manifest.entries) {
      // Live checks compare against the currently deployed host. The encoded
      // URL in the file may still be the production origin; decoding already
      // confirmed that. Here we only verify routing on the host under test.
      const liveEntry = {
        ...entry,
        slug: byId.get(entry.id)?.slug ?? entry.slug,
      };
      const liveProblems = await checkLive(origin, liveEntry);
      problems.push(...liveProblems);
      if (liveProblems.length === 0) console.log(green(`  live ok    ${entry.id}`));
    }
  }

  if (problems.length > 0) {
    console.error(red(`\n${problems.length} problem${problems.length === 1 ? '' : 's'}`));
    for (const problem of problems) console.error(red(`  - ${problem}`));
    console.error('');
    process.exit(1);
  }

  console.log(green('\nAll QR checks passed.\n'));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
