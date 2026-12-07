# Monitoring and operations

## Uptime

Monitor at least:

- `https://<production-host>/`
- `https://<production-host>/products/<one-published-slug>`
- `https://<production-host>/q/<one-published-id>` (expect 307 then 200)

Alert the company inbox on consecutive failures.

## QR links

- After every production deployment: `pnpm qr:verify --live --dir qr --origin https://<production-host>`
- Weekly: GitHub Actions schedule in `.github/workflows/ci.yml`

## Performance

- Vercel Speed Insights is enabled in the root layout on Vercel deployments.
- Optional: `pnpm lighthouse` against a local or preview server (`lighthouserc.cjs`).
- Check PageSpeed Insights and Search Console monthly once traffic exists.

## Contact form

- Watch Vercel runtime logs for the `/contact` Server Action.
- Alert on repeated Resend or Turnstile failures.
- Configure a Vercel Firewall rate-limit rule on `/contact`.

## Expiry

- Domain: multi-year registration, auto-renew, calendar reminder 60 days before expiry.
- Certificates: handled by Vercel.
