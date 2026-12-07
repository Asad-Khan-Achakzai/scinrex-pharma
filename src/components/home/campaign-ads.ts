/**
 * Advertising lines for the three homepage campaigns.
 * Ingredients and amounts are taken from the product files and the printed packs.
 * Benefit language stays inside those sources. No new treatment claims.
 */

export type CampaignFact = {
  name: string;
  detail?: string;
};

export type CampaignCreative = {
  headline: string;
  /** Used when the product file has no tagline of its own. */
  support: string;
  facts: CampaignFact[];
  lifestyle: {
    src: string;
    /** Decorative. The pack alt and the headline carry the accessible name. */
  };
  /** Flat front face of the printed carton. Used in place of a studio pack shot. */
  pack?: { src: string };
  cta: string;
};

export const campaignCreatives: Record<string, CampaignCreative> = {
  zefertil: {
    headline: 'For her wellness.',
    support: "Women's fertility support.",
    facts: [{ name: 'Myo-Inositol' }, { name: 'D-Chiro-Inositol' }, { name: 'CoQ10' }],
    lifestyle: { src: '/images/campaigns/zefertil-lifestyle.jpg' },
    cta: 'Explore product',
  },
  nervixa: {
    headline: 'Nourishment for every day.',
    support: 'Active B vitamins, in each tablet.',
    facts: [
      { name: 'L-Methylfolate', detail: '6 mg' },
      { name: 'Pyridoxal-5-Phosphate', detail: '35 mg' },
      { name: 'Methylcobalamin', detail: '2 mg' },
    ],
    lifestyle: { src: '/images/campaigns/nervixa-lifestyle.jpg' },
    pack: { src: '/images/campaigns/nervixa-pack.jpg' },
    cta: 'Explore product',
  },
  'scinex-d': {
    headline: 'Bright support, every day.',
    support: 'Super Immune Support',
    facts: [
      { name: 'Vitamin D3', detail: '200,000 IU' },
      { name: 'Vitamin K2', detail: '120 mcg' },
      { name: '1 softgel capsule' },
    ],
    lifestyle: { src: '/images/campaigns/scinex-lifestyle.jpg' },
    pack: { src: '/images/campaigns/scinex-pack.jpg' },
    cta: 'Explore product',
  },
};

export function campaignCreative(id: string): CampaignCreative | undefined {
  return campaignCreatives[id];
}
