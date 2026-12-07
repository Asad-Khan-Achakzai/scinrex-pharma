/**
 * Records the company's approval of a product's medical content.
 *
 *   pnpm content:approve <slug> --by "Name, Role" --source "DS-NERVIXA-1" --summary "First approved version"
 *
 * Optional:
 *   --date YYYY-MM-DD   approval date on the signed sheet (defaults to today)
 *   --publish           also change a draft product to "published"
 *
 * The script fingerprints the medical fields, writes the approval record,
 * increments `revision` and appends to `revisionHistory`. Run it only with a
 * signed product data sheet in hand; the sheet reference is stored in the file.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { z } from 'zod';

import { approvalState, computeFingerprint, publishProblems } from '../src/lib/content/approval';
import { isoDateSchema, productSchema } from '../src/lib/content/schemas';

import { fail, green, parseArgs, stringFlag, yellow } from './lib/cli';

const USAGE =
  'Usage: pnpm content:approve <slug> --by "Name, Role" --source "<signed sheet reference>" --summary "<what changed>" [--date YYYY-MM-DD] [--publish]';

function main() {
  const args = parseArgs(process.argv.slice(2));
  const slug = args.positional[0];
  const approvedBy = stringFlag(args, 'by');
  const sourceDocument = stringFlag(args, 'source');
  const summary = stringFlag(args, 'summary');
  const approvedOn = stringFlag(args, 'date') ?? new Date().toISOString().slice(0, 10);
  const publish = args.flags.has('publish');

  if (!slug || !approvedBy || !sourceDocument || !summary) fail(USAGE);
  if (!isoDateSchema.safeParse(approvedOn).success) fail('--date must use the format YYYY-MM-DD.');
  if (/draft/i.test(sourceDocument)) {
    fail(
      `"${sourceDocument}" is a draft sheet reference. Approval needs the reference of a sheet the company has signed.`,
    );
  }

  const file = path.join(process.cwd(), 'content', 'products', `${slug}.json`);
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
  } catch {
    fail(`Cannot read content/products/${slug}.json`);
  }

  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) fail(`The product file is not valid:\n${z.prettifyError(parsed.error)}`);
  const product = parsed.data;

  if (approvalState(product) === 'approved') {
    fail(`${product.name} is already approved at revision ${product.revision} and has not changed since.`);
  }

  const fingerprint = computeFingerprint(product);
  const revision = product.revision + 1;

  raw.revision = revision;
  raw.approval = { approvedBy, approvedOn, sourceDocument, fingerprint };
  raw.revisionHistory = [
    ...(Array.isArray(raw.revisionHistory) ? raw.revisionHistory : []),
    { revision, date: approvedOn, summary, approvedBy },
  ];

  // What still blocks publication once this approval is in place.
  const remaining = publishProblems(productSchema.parse(raw));

  if (publish) {
    if (remaining.length > 0) {
      fail(`${product.name} cannot be published yet:\n${remaining.map((p) => `  - ${p}`).join('\n')}`);
    }
    if (raw.status === 'draft') raw.status = 'published';
  }

  writeFileSync(file, `${JSON.stringify(raw, null, 2)}\n`);

  console.log(green(`\nApproved ${product.name} at revision ${revision}.`));
  console.log(`  Approved by: ${approvedBy}`);
  console.log(`  Date:        ${approvedOn}`);
  console.log(`  Source:      ${sourceDocument}`);
  console.log(`  Status:      ${String(raw.status)}`);
  if (remaining.length > 0) {
    console.log(yellow('\nStill needed before this product can be published:'));
    for (const problem of remaining) console.log(yellow(`  - ${problem}`));
  }
  console.log('\nCommit the changed file through a pull request, with the signed sheet attached.\n');
}

main();
