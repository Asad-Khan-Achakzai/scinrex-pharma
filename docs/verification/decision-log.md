# Decision log and asset checklist

Status of every client decision and missing asset from the implementation plan (Section 17).

Nothing in this file has been confirmed by Scinrex Pharma. Where the build needed a value to proceed, a provisional one was used. Each is listed with the file to change once the company decides.

## Decisions

| ID | Decision | Status | Provisional value used in the build | Where to change |
| --- | --- | --- | --- | --- |
| D1 | Brand spelling, legal name | Open | "Scinrex Pharma", as printed on all three packs | `content/site.json` |
| D1 | Production domain, www or apex | Open | None. `PRODUCTION_ORIGIN` is `null`, which blocks production builds and QR release | `src/lib/config/site.ts` |
| D2 | Current logo, brand guideline | Open | Wordmark paths extracted from the supplied logo PDF, without the address block | `src/components/ui/logo.tsx`, `public/images/brand/` |
| D2 | Reversed logo for dark surfaces | Open | Same paths with the blue letters in white, as seen on the Nervixa pack | `src/components/ui/logo.tsx` |
| D2 | Favicon / compact icon | Open | The "X" element cropped from the supplied wordmark | `src/app/icon.svg` |
| D3 | Content updates need a developer at launch | Open | Assumed accepted | `docs/handover.md` |
| D4 | Product ID format | Open | Five characters, lowercase letters and digits, no `0 1 i l o` | `src/lib/content/schemas.ts` |
| D4 | What the existing Scinex-D QR encodes | Open | Could not be decoded from the supplied image (see below) | `content/legacy-redirects.json` |
| D4 | Whether packs keep a separate social QR | Open | Not assumed | Packaging artwork |
| D5 | Category names | Open | "Women's Health" and "Vitamins & Supplements" | `content/categories.json` |
| D5 | Positioning of Nervixa | Open | Placed in "Vitamins & Supplements". No indication is stated on the pack, so none is shown | `content/products/nervixa.json` |
| D6 | Company facts for About and Quality | Open | None written. Sections are omitted until supplied | `content/pages/about.json`, `content/pages/quality.json` |
| D6 | Permission to name SOIS Life Sciences and show its certifications | Open | SOIS is named only where the pack names it (product page, "Manufactured by"). No certification marks are shown | `content/pages/quality.json` |
| D7 | Published address | Open | Address from the logo lockup: Plot-25, Block-3 BMCHS, Shaheed-e-Millat Expressway, Karachi | `content/site.json` |
| D7 | Phone, email, WhatsApp, social links, enquiry recipient | Open | None. These elements do not render until supplied | `content/site.json`, Vercel environment variables |
| D8 | Show price | Open | Not shown and not modelled | - |
| D8 | Show registration (C.E. & P.E.) numbers | Open | Recorded in the product files with `display: false` | `content/products/*.json` |
| D9 | English only at launch | Assumed | English only. Urdu product names are shown where transcribed | - |
| D10 | Vercel Pro account, company-owned accounts | Open | No account created | `docs/handover.md` |
| D11 | Named approver for medical content | Open | None. All three products are `draft` with no approval record | `pnpm content:approve` |
| D11 | Verified product classification per product | Open | `productClass` is empty for all products | `content/products/*.json` |
| D11 | Final disclaimer wording | Open | The statement printed on the Nervixa and Scinex-D packs is used on those two products only | `content/products/*.json` |
| D12 | Who produces campaign banners | Open | Provisional slides built from the supplied pack renders with live text | `content/slides.json` |

## Existing Scinex-D QR code

The Scinex-D artwork carries a QR code labelled "Scan to follow us". In the supplied file (`reference images/product 3.jpeg`) the code is about 55 pixels wide and JPEG-compressed. Two decode attempts failed (Apple Vision in planning, jsQR on an enlarged crop during the build).

Needed from the company: the source artwork or a photo of a printed pack, and whether packs with this code are already in circulation. The handling for each case is in `docs/qr-release-checklist.md`.

## Points for the company to check on the artwork

- Zefertil front panel: "Chormium". The composition panel appears to read "Chromium".
- Zefertil front panel: "Advanced Formula For: Poly Ovarian Syndrome (PCOS)". This line is recorded in the data sheet but is not included in the website draft until the company confirms it may be published.
- Zefertil: no nutraceutical statement or C.E. & P.E. number is visible on the supplied artwork.
- Zefertil: the logo differs from the one on the other two packs and in the logo PDF.
- Scinex-D: "Cholecalceferol" in the Supplement Facts panel; "Colecalciferol" on the front.
- Nervixa side panels: "Methycobalamin"; front and composition panel read "Methylcobalamin".
- Head office reads "Karachi, Pakistan" on packs; the logo lockup gives a full street address.
- Logo file name reads "Scienrex"; all packs read "SCINREX".

## Missing assets

| Asset | Status | Used in the meantime |
| --- | --- | --- |
| Standalone logo, colour and reversed (vector) | Missing | Extracted wordmark (see D2) |
| Compact icon for favicon | Missing | "X" element from the wordmark |
| Brand guidelines | Unknown | Tokens derived from the three logo colours |
| Source artwork (AI/PDF) for all three packs | Missing | WhatsApp-compressed JPEG flats |
| High-resolution packshots, all three products | Missing | Nervixa and Scinex-D: supplied renders (1600 px and 1533 px wide). Zefertil: a 550 px crop of the flat artwork |
| Unit images (sachet, blister, softgel) | Missing | None |
| Legible Zefertil composition | Missing | No composition is shown for Zefertil |
| Campaign banners, desktop and phone crops | Missing | Provisional product slides |
| Company text, photography | Missing | None |
| Category icons or illustrations | Missing | Icons from the site icon set |
| Certificate files | Missing | None |
| Product leaflets or other documents | Missing | None |
| Privacy policy and terms | Missing | Drafts for legal review, not built in production |
| DNS access | Missing | - |

All provisional images are flagged `"provisional": true` in the content files. Content validation refuses to publish a product while its primary image carries that flag.
