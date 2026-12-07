import { describe, expect, it } from 'vitest';

import { productionOriginProblems } from '@/lib/config/site';

describe('productionOriginProblems', () => {
  it('accepts a normal https domain', () => {
    expect(productionOriginProblems('https://www.scinrex.com')).toEqual([]);
  });

  it('rejects localhost, vercel.app and missing values', () => {
    expect(productionOriginProblems(null).length).toBeGreaterThan(0);
    expect(productionOriginProblems('http://localhost:3000').length).toBeGreaterThan(0);
    expect(productionOriginProblems('https://scinrex.vercel.app').length).toBeGreaterThan(0);
  });
});
