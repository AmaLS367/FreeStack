## Summary

Briefly describe the changes in this Pull Request.

## Type of Change

- [ ] New catalog offer
- [ ] Update to an existing catalog offer (limits, pricing, card rule, links)
- [ ] Code / UI / SEO change
- [ ] Docs or tooling only

## Catalog Checklist (required when `data/offers/**` changes)

- [ ] The file lives at `data/offers/<category>/*.json` and `classification.category` + `classification.subcategory` match `data/categories.json` exactly.
- [ ] `access.free_limits` lists real limits with a `period` (e.g. `500 MB` / `per project`), not marketing sentences. If the source does not state a number, use `null` — never invent a limit or a bare "Free".
- [ ] `access.requirements.card_required` is honest: `not_required`, `required`, `conditional`, or `unknown` when the official page does not say.
- [ ] `evidence.sources` contains official HTTPS URLs with `source_type` and `checked_at`, and `evidence.claims` quotes the source verbatim for **every** limit and card claim (with `field_path`).
- [ ] `verification.status` is `needs_review` for new/self-submitted entries. Only set `verified` if you independently re-checked every quote against the official page today and recorded that date.
- [ ] Logo added as `public/logos/<name>.svg` (SVG preferred; `.png` / `.webp` accepted), square-ish, transparent background, **≤5,120 bytes**, from the provider's own site or mark — only if you own it or have permission.
- [ ] Logo wired up in `src/lib/offers/offerLogos.ts` (`'<slug>': '/logos/<name>.svg'`). Leave `identity.logo_url` as `null`: when set, it must be an absolute HTTPS URL.
- [ ] Catalog counts updated everywhere they are asserted: `src/lib/seo/catalogStats.ts`, `data/site-facts.json`, the three descriptions in `index.html`, `public/manifest.webmanifest`.
- [ ] Derived files updated: `data/state-report-summary.json` (recompute via `src/lib/seo/stateReportStats.ts`), your category's verified count in `src/lib/offers/offerLogos.test.ts`, your slug in `src/lib/filters/popularityRankings.ts`.
- [ ] Bootstrap regenerated with `npx tsx scripts/build-bootstrap.ts` (do not hand-edit `src/lib/data/homeBootstrap.json`).
- [ ] If total / verified / no-card counts changed: OG cards regenerated with `npm run og:generate` (requires ImageMagick + DejaVu fonts) and `data/og-fingerprint.json` committed. If you cannot run it locally, say so here instead of hand-editing the fingerprint.
- [ ] Any affiliation with the submitted tool is disclosed in this PR (self-submissions are welcome when the claims are verifiable from official docs).

## Verification Checklist

- [ ] I ran `npm run verify` (`lint`, `test`, `validate:data`, `build`, `perf:check`) locally and all checks pass.
- [ ] I ran `npm run check:internal-links`, `npm run check:og` and (for catalog count changes) `npm run build:pages`.
- [ ] All catalog URLs use `https://` and point to official provider domains (no affiliate parameters, no URL shorteners).
- [ ] Any `"status": "verified"` catalog changes include official source URLs and quotes in `evidence`.
- [ ] No secrets, tokens, `.env` files, or runtime report files are included in this diff.

## Official Sources Cited (for catalog changes)

- Official Pricing / Docs URL: `https://...`