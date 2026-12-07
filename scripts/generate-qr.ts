/**
 * Generates print-ready QR codes for every published (or included draft) product.
 *
 *   pnpm qr:generate              # writes to qr/draft/ (never for print)
 *   pnpm qr:generate --release    # writes to qr/ when PRODUCTION_ORIGIN is set
 *
 * Encodes https://<production-origin>/q/<id>. Refuses localhost, preview and
 * vercel.app hosts. Once an entry is in the release manifest, its URL cannot change.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { PNG } from 'pngjs';
import QRCode from 'qrcode';

import { includeDrafts, PRODUCTION_ORIGIN, productionOriginProblems } from '../src/lib/config/site';
import { loadContentFromFiles } from '../src/lib/content/file-loader';
import { qrPath } from '../src/lib/content/redirects';

import { bold, fail, green, parseArgs, yellow } from './lib/cli';

type ManifestEntry = {
  id: string;
  slug: string;
  url: string;
  svg: string;
  png: string;
  svgSha256: string;
  pngSha256: string;
  generatedOn: string;
  printReleased: boolean;
};

type Manifest = {
  version: 1;
  origin: string;
  generatedOn: string;
  entries: ManifestEntry[];
};

function sha256(buffer: Buffer | string): string {
  return createHash('sha256').update(buffer).digest('hex');
}

function readManifest(file: string): Manifest | null {
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')) as Manifest;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const release = args.flags.has('release');
  const rootDir = process.cwd();
  const outDir = path.join(rootDir, 'qr', release ? '' : 'draft');
  const manifestPath = path.join(outDir, 'manifest.json');

  const origin = PRODUCTION_ORIGIN;
  const problems = productionOriginProblems(origin);
  if (release && problems.length > 0) {
    fail(
      `Cannot release QR codes:\n${problems.map((p) => `  - ${p}`).join('\n')}\n\nSet PRODUCTION_ORIGIN in src/lib/config/site.ts first.`,
    );
  }

  // Draft mode still needs a stable absolute URL for the files themselves.
  const encodeOrigin = origin ?? 'https://qr.invalid.example';
  if (!release) {
    console.log(
      yellow(
        '\nDraft mode: writing to qr/draft/. These files are never for print.\n' +
          (origin
            ? `Encoding ${encodeOrigin}/q/<id>.\n`
            : 'PRODUCTION_ORIGIN is not set; draft codes encode a non-routable placeholder host.\n'),
      ),
    );
  }

  const data = await loadContentFromFiles(rootDir);
  const products = data.products.filter(
    (product) => product.status === 'published' || product.status === 'discontinued' || includeDrafts(),
  );

  if (products.length === 0) fail('No products available to generate QR codes for.');

  const previous = readManifest(path.join(rootDir, 'qr', 'manifest.json'));
  const previousById = new Map((previous?.entries ?? []).map((entry) => [entry.id, entry]));

  mkdirSync(outDir, { recursive: true });
  const generatedOn = new Date().toISOString().slice(0, 10);
  const entries: ManifestEntry[] = [];

  for (const product of products) {
    const url = `${encodeOrigin}${qrPath(product.id)}`;
    const prior = previousById.get(product.id);
    if (prior && prior.url !== url && prior.printReleased) {
      fail(
        `Product ${product.id} already has a print-released QR encoding ${prior.url}. Issued URLs cannot change.`,
      );
    }

    const svg = await QRCode.toString(url, {
      type: 'svg',
      errorCorrectionLevel: 'Q',
      margin: 4,
      color: { dark: '#000000', light: '#FFFFFF' },
    });

    const pngBuffer = await QRCode.toBuffer(url, {
      type: 'png',
      errorCorrectionLevel: 'Q',
      margin: 4,
      width: 2000,
      color: { dark: '#000000', light: '#FFFFFF' },
    });

    // Sanity: ensure the PNG is a real image before writing.
    PNG.sync.read(pngBuffer);

    const svgName = `${product.id}.svg`;
    const pngName = `${product.id}.png`;
    writeFileSync(path.join(outDir, svgName), svg, 'utf8');
    writeFileSync(path.join(outDir, pngName), pngBuffer);

    entries.push({
      id: product.id,
      slug: product.slug,
      url,
      svg: svgName,
      png: pngName,
      svgSha256: sha256(svg),
      pngSha256: sha256(pngBuffer),
      generatedOn,
      printReleased: Boolean(prior?.printReleased),
    });

    console.log(`  ${product.id}  ${product.slug}  →  ${url}`);
  }

  const manifest: Manifest = {
    version: 1,
    origin: encodeOrigin,
    generatedOn,
    entries,
  };
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  console.log(bold(`\nWrote ${entries.length} QR code(s) to ${path.relative(rootDir, outDir)}/`));
  console.log(green('Done. Run `pnpm qr:verify` before any handover.\n'));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
