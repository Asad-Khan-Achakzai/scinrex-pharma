# QR release checklist

QR files are released for packaging only after every step below is recorded.

## Before generation

1. `PRODUCTION_ORIGIN` in `src/lib/config/site.ts` is the final HTTPS domain.
2. The product is `published` (or already `discontinued` with a live page).
3. The product ID will never be reused.

## Generate and verify

```bash
pnpm content:validate
pnpm qr:generate --release
pnpm qr:verify --dir qr
pnpm qr:verify --live --dir qr
```

Decode and live checks must pass. The live check confirms:

- `GET /q/<id>` returns **307** to `/products/<slug>`
- The product page returns **200** and includes `data-product-id="<id>"`

## Print proof gate

1. Packaging designer places the supplied SVG without redrawing, recolouring or non-uniform scaling.
2. Scan the code from the final artwork on screen at 100% size.
3. Print a proof at final size on the actual carton stock and finish.
4. Scan with older and current iPhone and Android cameras, plus at least one third-party scanner, in normal light, dim light and under glare.
5. Confirm placement: not across a fold, seam or glue flap; quiet zone clear.
6. If any device fails in normal light, adjust size or contrast and repeat.
7. Company signs off the proof.
8. Mark the manifest entry `printReleased: true` in a follow-up commit.

## Existing Scinex-D QR

The artwork QR could not be decoded from the supplied JPEG. Once the company provides the payload:

| Case | Action |
| --- | --- |
| Not yet printed | Replace with `/q/w6pd2`. Decide whether a separate social QR remains. |
| Printed, points to a domain the company controls | Add a permanent entry in `content/legacy-redirects.json` and keep it forever. |
| Printed, points to a third-party page | Cannot be redirected by this site. Correct at the next print run. |
