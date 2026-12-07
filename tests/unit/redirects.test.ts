import { describe, expect, it } from 'vitest';

import { buildRedirects, findRedirectProblems } from '@/lib/content/redirects';

const products = [
  { id: 'm9c3x', slug: 'nervixa', previousSlugs: ['old-nervixa'], status: 'published' as const },
  { id: 'w6pd2', slug: 'scinex-d', previousSlugs: [], status: 'draft' as const },
];

describe('buildRedirects', () => {
  it('creates temporary QR redirects and permanent slug redirects', () => {
    const rules = buildRedirects(products, [], { includeDrafts: true });
    expect(rules).toContainEqual({
      source: '/q/m9c3x',
      destination: '/products/nervixa',
      permanent: false,
    });
    expect(rules).toContainEqual({
      source: '/products/old-nervixa',
      destination: '/products/nervixa',
      permanent: true,
    });
    expect(rules.some((rule) => rule.source === '/q/w6pd2')).toBe(true);
  });

  it('excludes drafts when includeDrafts is false', () => {
    const rules = buildRedirects(products, [], { includeDrafts: false });
    expect(rules.some((rule) => rule.source === '/q/w6pd2')).toBe(false);
  });

  it('keeps a client-review draft reachable without treating it as published', () => {
    const rules = buildRedirects(
      [{ id: 'h4tq8', slug: 'zefertil', previousSlugs: [], status: 'draft', clientReview: true }],
      [],
      { includeDrafts: false },
    );
    expect(rules).toContainEqual({
      source: '/q/h4tq8',
      destination: '/products/zefertil',
      permanent: false,
    });
  });

  it('adds legacy redirects for printed addresses the company controls', () => {
    const rules = buildRedirects(products, [{ source: '/scinex-d', productId: 'w6pd2' }], {
      includeDrafts: true,
    });
    expect(rules).toContainEqual({
      source: '/scinex-d',
      destination: '/products/scinex-d',
      permanent: true,
    });
  });
});

describe('findRedirectProblems', () => {
  it('detects duplicate sources and redirect chains', () => {
    const problems = findRedirectProblems(
      [
        { id: 'm9c3x', slug: 'nervixa', previousSlugs: ['legacy'], status: 'published' },
        { id: 'w6pd2', slug: 'legacy', previousSlugs: [], status: 'published' },
      ],
      [],
    );
    expect(problems.length).toBeGreaterThan(0);
  });
});
