/**
 * Content approval.
 *
 * The medical fields of a product are fingerprinted when the company approves
 * them. If any of those fields changes afterwards, the fingerprint no longer
 * matches and the product cannot be published until it is approved again.
 */
import { createHash } from 'node:crypto';

import type { Product } from './schemas';

/** Fields that carry medical or regulatory meaning. Presentation fields are not included. */
export const MEDICAL_FIELDS = [
  'name',
  'nameUrdu',
  'genericName',
  'tagline',
  'dosageForm',
  'productClass',
  'regulatoryStatement',
  'shortDescription',
  'description',
  'highlights',
  'benefits',
  'intendedUse',
  'composition',
  'directions',
  'dosage',
  'warnings',
  'precautions',
  'storage',
  'variants',
  'manufacturedById',
  'manufacturedForId',
  'registration',
  'documents',
  'additionalSections',
] as const satisfies readonly (keyof Product)[];

/** JSON with object keys in a fixed order, so equal content always hashes equally. */
function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function computeFingerprint(product: Product): string {
  const subset: Record<string, unknown> = {};
  for (const field of MEDICAL_FIELDS) subset[field] = product[field];
  return createHash('sha256').update(canonicalJson(subset)).digest('hex');
}

export type ApprovalState = 'approved' | 'missing' | 'stale';

export function approvalState(product: Product): ApprovalState {
  if (!product.approval) return 'missing';
  return product.approval.fingerprint === computeFingerprint(product) ? 'approved' : 'stale';
}

/**
 * Everything that must be true before a product may leave draft.
 * Returns the reasons it may not; an empty list means it is publishable.
 */
export function publishProblems(product: Product): string[] {
  const problems: string[] = [];
  if (!product.composition) problems.push('Composition is missing.');
  if (!product.dosage && !product.directions) problems.push('A dosage or directions statement is missing.');
  if (product.storage.length === 0) problems.push('Storage instructions are missing.');
  if (!product.manufacturedById && !product.manufacturedForId) problems.push('Manufacturer is missing.');
  if (!product.images.primary) problems.push('A primary image is missing.');
  if (product.images.primary?.provisional) {
    problems.push('The primary image is a provisional stand-in; supply a proper packshot.');
  }

  const state = approvalState(product);
  if (state === 'missing') {
    problems.push('No approval record. Run `pnpm content:approve` with the signed data sheet reference.');
  }
  if (state === 'stale') {
    problems.push('Medical content has changed since it was approved. It must be approved again.');
  }
  return problems;
}
