# Scinrex Pharma website

Premium pharmaceutical product-information and corporate website.

## Stack

- Next.js (App Router), React, TypeScript
- Tailwind CSS v4
- Motion + Embla Carousel
- Zod-validated JSON content
- Vercel hosting (static generation + one contact Server Action)

## Quick start

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Local development |
| `pnpm build` | Validate content, then production build |
| `pnpm check` | Lint, typecheck, content validation, unit tests |
| `pnpm content:validate` | Validate content files |
| `pnpm content:approve` | Stamp medical-content approval |
| `pnpm qr:generate` | Generate QR codes (`--release` for print) |
| `pnpm qr:verify` | Decode (and optionally `--live` check) QR files |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | Playwright end-to-end tests |
| `pnpm lighthouse` | Lighthouse CI budgets |

## Project layout

- `content/` — products, categories, slides, pages, site settings
- `public/images/` — brand, product and banner assets
- `qr/` — print-ready QR files (not publicly served)
- `scripts/` — validation, approval, QR tooling
- `src/app/` — routes
- `src/components/` — UI, product, home, forms, motion, SEO
- `src/lib/content/` — schemas, repository interface, file loader
- `docs/` — verification sheets, QR checklist, handover

## Content rule

No medical claim, benefit, ingredient, quantity or dosage is invented by developers. Every such value comes from a company-signed product data sheet and carries an approval record. See `docs/verification/`.

## Status

Products are currently `draft` with provisional images while brand, domain and signed data sheets are confirmed. Preview builds show drafts; production builds will exclude them until approved and published.
