# Contributing to FreeStack

Thank you for helping keep FreeStack accurate, verifiable, and safe for developers, students, and builders!

Every catalog entry in FreeStack lives in Git under `data/offers/<category>/*.json` and is validated against `schema/offer.schema.json` and `data/sources/registry.json`.

---

## 1. Core Contribution Rules

1. **Official HTTPS Sources Only**:
   - Every offer link (`official`, `signup`, `pricing`, `documentation`) and every `evidence.sources[].url` must use `https://` and point to the provider's official domain or official GitHub repository.
   - No URL shorteners (`bit.ly`, `t.co`, `tinyurl.com`, etc.), no affiliate/referral parameters (`?ref=`, `?aff=`, `utm_*`), no credentials in URLs, and no IP literals or localhost addresses.
2. **Honest Pricing & Card Classification**:
   - Never classify a time-limited free trial (`free_trial_credit`) as an always-free tier (`free_tier`).
   - Set `access.requirements.card_required` accurately (`not_required`, `required`, `conditional`, or `unknown`). Never guess—use `"unknown"` if the official documentation does not state whether a payment card is required.
3. **Verifiable Evidence Quotes**:
   - Entries marked `"status": "verified"` must cite at least one official source in `evidence.sources` and include verbatim or factual claims in `evidence.claims` with an ISO date (`YYYY-MM-DD`).
   - Bulk-imported or community-scraped entries without human verification of pricing/quotas must be marked `"status": "unverified"` or `"status": "needs_review"`.
4. **Plain Text Only in Catalog Fields**:
   - Do not include raw HTML tags (`<script>`, `<img>`, `<iframe>`, etc.), control characters, zero-width characters, or bidirectional override characters in `name`, `provider`, `description`, `free_limits`, or `claims`.

---

## 2. What Gets Rejected Automatically

Pull requests will be rejected by CI (`npm run validate:data`) or maintainers if they contain:
- Affiliate links, referral codes, sponsored placements, or tracking query strings (`utm_*`, `ref=`, `aff=`, `partner=`).
- Non-HTTPS URLs (`http://`, `javascript:`, `data:`), punycode homograph domains (`xn--` unless explicitly allowlisted), or URL shorteners.
- Tools that require paid subscriptions upfront with no genuine free tier, open-source edition, or verified student benefit.
- Unofficial wrappers, pirated keys, leaked credentials, or services that violate third-party Terms of Service.
- Catalog changes that leave the derived counts stale (`data/state-report-summary.json`, `data/og-fingerprint.json`, the category counts asserted in `src/lib/offers/offerLogos.test.ts`).
- Modifications that break `npm run verify` (`lint`, `test`, `validate:data`, `build`, `perf:check`).

---

## 3. Local Development & Validation Workflow

### Prerequisites
- **Node.js**: `>= 24.0.0` (see `.nvmrc`)
- **npm**: Use `npm ci` with `package-lock.json` (do not commit alternative lockfiles).

### Running Checks Before Opening a Pull Request

```bash
# 1. Install dependencies cleanly
npm ci

# 2. Validate all catalog JSON files, schemas, URLs, and source registry rules
npm run validate:data

# 3. Run TypeScript typechecking and unit/security tests
npm run lint
npm test

# 4. Run the full verification suite (lint + test + validate:data + build + perf:check)
npm run verify

# 5. Only needed once your change adds, renames, or removes catalog offers
npm run check:internal-links
npm run check:og
npm run build:pages
```

`npm run check:og` fails when the catalog counts baked into the committed OG cards no longer match `src/lib/seo/catalogStats.ts`, so regenerate the cards (`npm run og:generate`) whenever total / verified / no-card counts change. The generator needs ImageMagick (`convert`) and the `DejaVu-Sans` fonts; if you cannot install them, run everything else and say so in the PR.

---

## 4. Adding or Updating a Catalog Offer

A catalog entry is not just one JSON file: counts, bootstrap data, the derived state-report summary, and the OG cards all have to move together, or CI goes red. New entries start as `"status": "needs_review"`; a maintainer promotes them to `verified` after re-checking the quoted sources.

### 4.1 The offer file

1. Place the record at `data/offers/<category-folder>/<slug>.json`. `classification.category` and `classification.subcategory` must match entries in `data/categories.json` exactly.
2. Use a descriptive multi-word slug (e.g. `supabase-free-plan`, not `supabase`); the slug becomes the public URL `/offer/<slug>` and should not change after release.
3. `access.free_limits` must contain real limits, each with a `period` (`500 MB` / `per project`, `20` / `requests per minute`). Marketing sentences belong in `description`, not here. When the provider does not state a number, leave `value` as `null` — the UI renders `See official docs` instead of inventing a limit.
4. `access.requirements.card_required` must be `not_required`, `required`, `conditional`, or `unknown` when the official page stays silent. Never guess, and record the exact wording in `payment_method_notes`.
5. Keep paid prices out of `access.restrictions` — they rot. Record the capability boundary instead ("cloud sync is paid-plan only").
6. Normalise `classification.tags` to the catalog vocabulary (lowercase, kebab-case, with `os:` prefixes: `mcp`, `ai-agents`, `os:macos`, `os:windows`).

### 4.2 Evidence

- Every claim in `evidence.claims` must quote the cited `evidence.sources[]` entry verbatim (paraphrases get the PR sent back) and carry the ISO `checked_at` date on the source.
- Add claims for the limits, the card rule, the eligibility conditions, and any restriction you assert — a claim pointing at the wrong `field_path` is treated as unverified.
- Leave `verification.status` at `needs_review` unless you re-checked every quote yourself on the submission date; then note the date and sources in `verification.notes`.

### 4.3 Logo

- Add the mark as `public/logos/<name>.svg` (SVG preferred; `.png` / `.webp` accepted), square-ish, transparent background, **≤5,120 bytes** — `npm run perf:check` enforces that budget.
- Use the provider's own logo or favicon, and only submit it if you own the mark or have permission. Say which in the PR.
- Wire it up in `src/lib/offers/offerLogos.ts` as `'<slug>': '/logos/<name>.svg'`. Every catalogued offer must resolve to a real file in `public/logos` (a test enforces this).
- Leave `identity.logo_url` as `null`. When it is set the validator requires an absolute `https://` URL, so a relative `/logos/...` path there fails `validate:data`.

### 4.4 Derived files and counts

Update all of these in the same PR:

| File | What changes |
|---|---|
| `src/lib/seo/catalogStats.ts` | `CATALOG_TOTAL_OFFERS`, `CATALOG_VERIFIED_OFFERS`, `CATALOG_NO_CARD_OFFERS` |
| `data/site-facts.json` | `catalogMetrics` counts (+ `prerenderedHtmlPages` after a `build:pages` run) |
| `index.html` | the three description metas that quote the totals |
| `public/manifest.webmanifest` | `description` |
| `data/state-report-summary.json` | recompute from `src/lib/seo/stateReportStats.ts` (a parity test compares it with the live catalog) |
| `src/lib/offers/offerLogos.test.ts` | your category's verified-offer count |
| `src/lib/filters/popularityRankings.ts` | your slug in the category sequence |
| `src/lib/data/homeBootstrap.json` | regenerate with `npx tsx scripts/build-bootstrap.ts`, never by hand |
| `public/og/**` + `data/og-fingerprint.json` | regenerate with `npm run og:generate` when the headline counts changed |

`CITATION.cff`, `DEPLOY.md`, and `README.md` also quote the totals; keep them in sync when the numbers move.

---

## 5. Submitting Changes

1. Fork the repository and create a descriptive branch (e.g., `catalog/update-supabase-quotas` or `fix/filter-accessibility`).
2. Make your changes and run `npm run verify`.
3. Open a Pull Request completing all sections of `.github/pull_request_template.md`, including the official HTTPS pricing/docs URLs used to verify your change.

By submitting a contribution to FreeStack, you agree that your contribution is licensed under the project's [GNU Affero General Public License v3.0 (AGPL-3.0)](./LICENSE) and that you will abide by our [Code of Conduct](./CODE_OF_CONDUCT.md).
