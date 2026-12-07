# Handover guide

## What was built

A statically generated Next.js website for Scinrex Pharma:

- Product detail pages with permanent QR links (`/q/<id>`)
- Catalogue with search, category filter and sort
- Homepage with campaign slider and company bands
- About, Quality, Contact, Privacy and Terms
- Contact form (Resend + Cloudflare Turnstile)
- Content validation and approval stamping
- QR generation and verification scripts

## Accounts the company must own

- Git repository
- Vercel Pro team
- Domain registrar and DNS
- Resend (sending domain)
- Cloudflare Turnstile

Enable two-factor authentication on every account.

## Environment variables (Vercel)

Set per environment (Production and Preview):

| Name | Notes |
| --- | --- |
| `RESEND_API_KEY` | Secret |
| `CONTACT_TO_EMAIL` | Company inbox |
| `CONTACT_FROM_EMAIL` | Address on a domain verified in Resend |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public |
| `TURNSTILE_SECRET_KEY` | Secret |
| `CSP_MODE` | Optional. Use `report-only` while testing CSP changes |

Preview may use Cloudflare Turnstile test keys (see `.env.example`).

## DNS

1. Point the production domain to Vercel.
2. Choose www or apex as canonical in Vercel Domains; redirect the other.
3. Add Resend SPF and DKIM records for the sending domain.
4. Register the domain for several years with auto-renew.

## Before first production deploy

1. Close decisions D1–D12 in `docs/verification/decision-log.md`.
2. Set `PRODUCTION_ORIGIN` in `src/lib/config/site.ts`.
3. Replace provisional packshots; remove `"provisional": true`.
4. Sign product data sheets and run `pnpm content:approve -- --product <slug> --by "Name" --source "DS-..."`.
5. Set product `status` to `published`.
6. Publish About / Quality / legal pages once text is approved (`status: "published"`).
7. Configure Vercel WAF rate limiting on `/contact`.

## Adding a product

1. Add `content/products/<slug>.json` from a signed data sheet.
2. Add images under `public/images/products/<slug>/`.
3. Run `pnpm content:validate`.
4. Run `pnpm content:approve ...` then set `status` to `published`.
5. Open a pull request. CI must pass.
6. After production deploy: `pnpm qr:generate --release` and follow `docs/qr-release-checklist.md`.

## Adding a banner

1. Add desktop and mobile crops under `public/images/banners/`.
2. Add an entry to `content/slides.json`.
3. Validate, pull request, deploy.

## Renaming a product

1. Change `slug`.
2. Append the old slug to `previousSlugs`.
3. Do not change `id`.
4. Deploy. The QR link keeps working.

## Discontinuing a product

1. Set `status` to `discontinued`.
2. Optionally set `successorId`.
3. Keep the page and the QR link forever.

## Backups

- Git holds code, content, images, documents and QR files.
- Tag each release and export an archive to company storage.
- Keep original artwork with the company.
- Document DNS records and environment variable *names* (never secret values).

## Rollback

Vercel keeps previous deployments. Restore instantly from the Deployments tab.
