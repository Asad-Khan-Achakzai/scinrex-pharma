/**
 * Validates every content file. Runs before each build (`prebuild`) and in CI.
 *
 *   pnpm content:validate
 *
 * Exits with an error, which stops the build, when content is malformed,
 * a published product is unapproved or changed since approval, an image is
 * missing, or a permanent link would break.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { isProductionBuild } from '../src/lib/config/site';
import { ContentError, loadContentFromFiles } from '../src/lib/content/file-loader';
import { validateContent, type QrManifestEntry } from '../src/lib/content/validate';

import { bold, green, red, yellow } from './lib/cli';

function readIssuedQrCodes(rootDir: string): QrManifestEntry[] {
  const file = path.join(rootDir, 'qr', 'manifest.json');
  if (!existsSync(file)) return [];
  const manifest = JSON.parse(readFileSync(file, 'utf8')) as { entries?: QrManifestEntry[] };
  return manifest.entries ?? [];
}

async function main() {
  const rootDir = process.cwd();
  const production = isProductionBuild();

  let data;
  try {
    data = await loadContentFromFiles(rootDir);
  } catch (error) {
    if (error instanceof ContentError) {
      console.error(red(`\nContent error in ${error.file}`));
      console.error(error.details);
      console.error('');
      process.exit(1);
    }
    throw error;
  }

  const { errors, warnings } = validateContent(data, {
    rootDir,
    production,
    qrManifest: readIssuedQrCodes(rootDir),
  });

  const counts = { draft: 0, published: 0, discontinued: 0 };
  for (const product of data.products) counts[product.status]++;

  console.log(bold(`\nContent validation (${production ? 'production' : 'preview'} mode)`));
  console.log(
    `  ${data.products.length} products: ${counts.published} published, ${counts.draft} draft, ${counts.discontinued} discontinued`,
  );

  if (warnings.length > 0) {
    console.log(yellow(`\n${warnings.length} warning${warnings.length === 1 ? '' : 's'}`));
    for (const warning of warnings) console.log(yellow(`  - ${warning}`));
  }

  if (errors.length > 0) {
    console.error(red(`\n${errors.length} error${errors.length === 1 ? '' : 's'}`));
    for (const error of errors) console.error(red(`  - ${error}`));
    console.error('');
    process.exit(1);
  }

  console.log(green('\nContent is valid.\n'));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
