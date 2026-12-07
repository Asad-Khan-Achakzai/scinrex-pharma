/**
 * Content schemas. Every content file is parsed against these at build time,
 * so pages only ever receive complete, well-formed data.
 *
 * Objects are strict: an unknown or misspelt field fails the build.
 */
import { z } from 'zod';

/* ---------- Shared primitives ---------- */

export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, digits and single hyphens.');

/**
 * Immutable product identifier, also used in the permanent QR link.
 * Five characters; the alphabet leaves out 0, 1, i, l and o, which are easy to confuse.
 * Provisional until decision D4 is closed.
 */
export const productIdSchema = z
  .string()
  .regex(/^[a-hjkmnp-z2-9]{5}$/, 'Product IDs are five characters from a-z and 2-9, without i, l or o.');

export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD.');

const text = z.string().trim().min(1);

/** Long text is stored as neutral blocks, never HTML, so it maps onto any CMS later. */
export const textBlockSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('paragraph'), text }),
  z.strictObject({ type: z.literal('heading'), text }),
  z.strictObject({
    type: z.literal('list'),
    ordered: z.boolean().default(false),
    items: z.array(text).min(1),
  }),
]);
export const textBlocksSchema = z.array(textBlockSchema).min(1);

/** `src` is a path under /public today and can be a remote URL once a CMS is used. */
export const imageSchema = z.strictObject({
  src: z.string().min(1),
  alt: text,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  /** Stand-in asset awaiting a proper file from the company. Blocks publication when set on a primary image. */
  provisional: z.boolean().default(false),
});

export const seoSchema = z.strictObject({
  title: text.optional(),
  description: text.optional(),
  image: imageSchema.optional(),
});

/* ---------- Product ---------- */

export const DOSAGE_FORMS = [
  'tablet',
  'capsule',
  'softgel-capsule',
  'sachet',
  'syrup',
  'suspension',
  'drops',
  'powder',
  'cream',
  'ointment',
  'gel',
  'injection',
  'other',
] as const;

export const compositionSchema = z.strictObject({
  /** Caption taken from the pack, for example "Each tablet contains". */
  servingLabel: text,
  items: z
    .array(
      z.strictObject({
        name: text,
        form: text.optional(),
        amount: text.optional(),
        unit: text.optional(),
        note: text.optional(),
      }),
    )
    .min(1),
  footnote: text.optional(),
});

export const approvalSchema = z.strictObject({
  approvedBy: text,
  approvedOn: isoDateSchema,
  /** Reference of the signed product data sheet the content was taken from. */
  sourceDocument: text,
  /** SHA-256 of the approved medical fields. Written by `pnpm content:approve`. */
  fingerprint: z.string().regex(/^[a-f0-9]{64}$/),
});

export const productSchema = z.strictObject({
  /* Identity */
  id: productIdSchema,
  slug: slugSchema,
  previousSlugs: z.array(slugSchema).default([]),
  status: z.enum(['draft', 'published', 'discontinued']),
  /**
   * Lists a draft in the production catalogue for client review.
   * It does not record medical approval and does not satisfy publication.
   */
  clientReview: z.boolean().default(false),
  successorId: productIdSchema.optional(),

  /* Naming */
  name: text,
  nameUrdu: text.optional(),
  genericName: text.optional(),
  tagline: text.optional(),

  /* Classification */
  categoryId: slugSchema,
  dosageForm: z.enum(DOSAGE_FORMS),
  /** Only set once the company has confirmed the classification in writing. */
  productClass: z.enum(['dietary-supplement', 'drug']).optional(),
  regulatoryStatement: text.optional(),

  /* Descriptions */
  shortDescription: text.optional(),
  description: textBlocksSchema.optional(),
  highlights: z.array(text).max(3).default([]),
  benefits: z.array(text).default([]),
  intendedUse: text.optional(),

  /* Composition, usage and safety */
  composition: compositionSchema.optional(),
  directions: textBlocksSchema.optional(),
  dosage: textBlocksSchema.optional(),
  warnings: z.array(text).default([]),
  precautions: z.array(text).default([]),
  storage: z.array(text).default([]),

  /* Packs */
  variants: z
    .array(
      z.strictObject({
        id: slugSchema,
        label: text,
        packSize: text,
        status: z.enum(['available', 'discontinued']).default('available'),
      }),
    )
    .min(1),

  /* Media */
  images: z.strictObject({
    primary: imageSchema.optional(),
    gallery: z.array(imageSchema).default([]),
  }),

  /* Organisations */
  manufacturedById: slugSchema.optional(),
  manufacturedForId: slugSchema.optional(),
  registration: z
    .strictObject({
      label: text,
      value: text,
      /** Shown on the product page only when the company approves it (decision D8). */
      display: z.boolean().default(false),
    })
    .optional(),

  /* Extras */
  documents: z
    .array(
      z.strictObject({
        title: text,
        type: z.enum(['leaflet', 'monograph', 'certificate', 'other']),
        file: z.string().regex(/^\/documents\/.+\.pdf$/, 'Documents are PDF files under /documents/.'),
        language: z.enum(['en', 'ur']).default('en'),
      }),
    )
    .default([]),
  additionalSections: z
    .array(z.strictObject({ title: text, body: textBlocksSchema }))
    .default([]),

  /* Merchandising */
  featured: z.boolean().default(false),
  launchDate: isoDateSchema.optional(),
  sortOrder: z.number().int().default(100),
  relatedProductIds: z.array(productIdSchema).default([]),

  seo: seoSchema.optional(),

  /* Governance */
  revision: z.number().int().min(0).default(0),
  approval: approvalSchema.optional(),
  revisionHistory: z
    .array(
      z.strictObject({
        revision: z.number().int().min(1),
        date: isoDateSchema,
        summary: text,
        approvedBy: text,
      }),
    )
    .default([]),
});

/* ---------- Other entities ---------- */

export const CATEGORY_ICONS = [
  'pill',
  'heart-pulse',
  'sparkles',
  'shield-check',
  'leaf',
  'sun',
  'brain',
  'baby',
  'bone',
  'activity',
  'droplets',
  'venus',
] as const;

export const categorySchema = z.strictObject({
  id: slugSchema,
  slug: slugSchema,
  name: text,
  description: text.optional(),
  icon: z.enum(CATEGORY_ICONS).default('pill'),
  image: imageSchema.optional(),
  order: z.number().int().default(100),
  seo: seoSchema.optional(),
});

export const slideSchema = z.strictObject({
  id: slugSchema,
  active: z.boolean().default(true),
  order: z.number().int().default(100),
  heading: text,
  text: text.optional(),
  cta: z.strictObject({ label: text, href: z.string().regex(/^\//, 'Use a path on this site.') }).optional(),
  /** Optional link to a product. Without banner artwork, the product's pack image is shown. */
  productId: productIdSchema.optional(),
  /** Campaign artwork in two crops: desktop about 12:5, phone about 4:5. */
  image: z.strictObject({ desktop: imageSchema, mobile: imageSchema }).optional(),
  /** "live": heading and text are rendered as HTML. "in-artwork": the text is part of the image. */
  textMode: z.enum(['live', 'in-artwork']).default('live'),
});

export const organizationSchema = z.strictObject({
  id: slugSchema,
  name: text,
  addressLines: z.array(text).default([]),
});

export const siteSettingsSchema = z.strictObject({
  name: text,
  legalName: text.optional(),
  description: text.optional(),
  organizationId: slugSchema,
  contact: z.strictObject({
    addressLines: z.array(text).default([]),
    phone: text.optional(),
    email: z.email().optional(),
    /** International format without "+" or spaces, for example 923001234567. */
    whatsapp: z.string().regex(/^\d{8,15}$/).optional(),
  }),
  social: z
    .array(
      z.strictObject({
        platform: z.enum(['Facebook', 'Instagram', 'TikTok', 'X', 'LinkedIn', 'YouTube']),
        url: z.url(),
      }),
    )
    .default([]),
  /** Short, verifiable facts shown under the homepage hero. Leave empty until the company supplies them. */
  trustItems: z.array(z.strictObject({ label: text, detail: text.optional() })).default([]),
  footerDisclaimer: text.optional(),
});

const pageSectionSchema = z.strictObject({ id: slugSchema, title: text, body: textBlocksSchema });

const pageBase = {
  /** Draft pages are not built on the live site and are left out of the navigation. */
  status: z.enum(['draft', 'published']),
  title: text,
  summary: text.optional(),
  sections: z.array(pageSectionSchema).default([]),
  updatedOn: isoDateSchema.optional(),
  seo: seoSchema.optional(),
};

export const pageSchema = z.strictObject(pageBase);

export const aboutPageSchema = z.strictObject({
  ...pageBase,
  mission: text.optional(),
  vision: text.optional(),
  /** The company owner. Shown only when the company has supplied the name. */
  owner: z
    .strictObject({
      name: text,
      /** Another name the owner is known by. */
      knownAs: text.optional(),
      summary: text,
    })
    .optional(),
});

export const qualityPageSchema = z.strictObject({
  ...pageBase,
  /** Organisation that manufactures the products, named only with its permission (decision D6). */
  manufacturerId: slugSchema.optional(),
  manufacturerNote: text.optional(),
  certifications: z
    .array(
      z.strictObject({
        name: text,
        /** The organisation that holds the certificate. Shown beside the name. */
        holderId: slugSchema,
        image: imageSchema.optional(),
      }),
    )
    .default([]),
});

export const legacyRedirectSchema = z.strictObject({
  source: z.string().regex(/^\/[A-Za-z0-9\-._~/]*$/, 'Use an exact path on this site.'),
  productId: productIdSchema,
  note: text.optional(),
});

/* ---------- Types ---------- */

export type TextBlock = z.infer<typeof textBlockSchema>;
export type ImageAsset = z.infer<typeof imageSchema>;
export type Seo = z.infer<typeof seoSchema>;
export type Product = z.infer<typeof productSchema>;
export type ProductStatus = Product['status'];
export type DosageForm = Product['dosageForm'];
export type Composition = z.infer<typeof compositionSchema>;
export type Category = z.infer<typeof categorySchema>;
export type CategoryIcon = Category['icon'];
export type Slide = z.infer<typeof slideSchema>;
export type Organization = z.infer<typeof organizationSchema>;
export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type Page = z.infer<typeof pageSchema>;
export type AboutPage = z.infer<typeof aboutPageSchema>;
export type QualityPage = z.infer<typeof qualityPageSchema>;
export type LegacyRedirectEntry = z.infer<typeof legacyRedirectSchema>;
