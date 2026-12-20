# FreeStack — SEO & AI Visibility Changelog

All work preserves FreeStack's non-negotiable promises: zero cookies, zero accounts, zero ad trackers (cookieless Cloudflare Web Analytics only), strict hash-based CSP (`script-src 'self' https://static.cloudflareinsights.com`), Home JS `<= 150 KB` gzip, Cloudflare Pages `< 20,000` files / `< 25 MB`/file, and `AGPL-3.0-only`.

---

## Phase 4 — International, CI SEO Gates & Measurement (2026-12-20)

- **Pre-Phase-4 Cleanups**:
  - Deleted unused duplicate IndexNow key `public/d757bdb14c7c4f679f5ba20e269b2fb4.txt` (kept active `public/3a935cd4f7ef47108870148a6a182b9d.txt`); updated `docs/seo/BING-SUBMISSIONS.md`.
  - Verified `dist-pages/_routes.json` explicitly excludes `/logos/*`, `/assets/*`, `/badges/*`, `/fonts/*`, `/og/*`, `/_data/*`, and `/favicon.svg` (with no `/*.svg` wildcard blocking `/badge/<slug>.svg`). Added automated tests in `src/lib/server/seoAndAiVisibility.test.ts`.
- **i18n Framework (Top 50 × 5 Locales)**:
  - Added deterministic `data/i18n/top-50-manifest.json` (`10` core hub/collection/report routes + `40` verified high-demand offers across `es`, `pt-BR`, `hi`, `id`, `ja`).
  - Added build-time/SSR module `src/lib/seo/i18n.ts` with strict `reviewStatus === "approved"` gating (requires non-empty `reviewer` and ISO `reviewedAt`), reciprocal `hreflang` + `x-default` emitter, `<html lang="...">` localized static HTML renderer, and `sitemaps/i18n.xml` builder.
  - Wired approved-only i18n rendering into `scripts/build-pages.ts` (`0` KB added to Home first-load JS).
  - Generated `250` starter `reviewStatus: "draft"` JSON skeletons under `content/i18n-drafts/{es,pt-BR,hi,id,ja}/` via `scripts/generate-i18n-drafts.ts` (zero machine translations published; `0` draft pages in `dist-pages/`).
  - Documented human translation & approval workflow in `docs/seo/I18N-WORKFLOW.md`.
- **Hardened CI SEO Regression Gates**:
  - Added `scripts/check-seo-gates.ts` (`npm run check:seo-gates`) verifying 8 post-build gates on `dist-pages/`: unique/present title & description, length caps & `"— Rules | FreeStack"` regression check, JSON-LD syntax/`@context`/`@type`, FAQ polarity vs. `card_required`, zero `noindex` leaks in `sitemap*.xml`, HTTPS canonical host/route hygiene, reciprocal `hreflang` + `x-default`, and Cloudflare Pages safety rails (`<= 18,000` files, `<= 24 MB`/file, no `assets/aistudio`, valid `_routes.json` exclusions).
  - Wired `npm run check:seo-gates` into `.github/workflows/ci.yml` right after `npm run perf:pages`.
- **AI Citation Tracking**:
  - Added `docs/ai-citation-tracking.md` and `docs/seo/ai-citation-tracking-template.csv` with **50 non-branded prompts** (incl. 10 regional/international prompts for India, Brazil, LATAM, Indonesia, and Japan) tracking ChatGPT, Google AI Overviews / AI Mode, Perplexity, and Copilot. Confirmed zero extra analytics scripts added.
- **Consolidated Rollout**:
  - Added ordered `"Post-Merge Operator Checklist"` at the top of `docs/seo/LAUNCH-CHECKLIST.md`.

---

## Phase 3 — Distribution, Badges, Provider Intake & IndexNow Safety (2026-12-20)

- **Deterministic `evidence_type` carry-over**: Covered all `8,468` offers at build/load time without mutating bulk MCP/API JSON files (`github_repo: 7,232`, `docs: 1,018`, `pricing_doc: 164`, `other: 54`). Added derivation caption to Report v2.
- **MCP Registry & agent discovery parity**: Updated `server.json` (`websiteUrl`), `SKILL.md` (removed stale `Content-Signal` claim, added `/badge/<slug>.svg` + `/api/health`), OpenAPI spec (`/badge/{slug}.svg`), parity test, and `docs/seo/MCP-REGISTRY-SUBMISSION.md`.
- **Dynamic live badges**: Added `functions/badge/[slug].js` (XML-escaped SVG backed by `423 KB` `_data/badge-index.json`), `src/lib/seo/badgeIndex.ts`, Express parity route, `_headers` `/badge/*` cache headers, `_routes.json` update (removed `/*.svg`), and embed snippets on `/badge` and `/offer/<slug>`.
- **Provider intake & status transparency**: Added `.github/ISSUE_TEMPLATE/provider_claim_update.yml`, lazy-loaded/SSR `/for-providers`, opt-in `scripts/probe-free-endpoints.ts` + `.github/workflows/probe-endpoints.yml` (default disabled), and honest `/status` page.
- **Dataset release prep**: Added `scripts/build-dataset-release.ts` (verified offers only + `SHA256SUMS.txt`) and `docs/seo/ZENODO-RELEASE.md` (`AGPL-3.0-only` unchanged).
- **IndexNow safety**: Defaulted `scripts/submit-indexnow.ts` to `--dry-run` on changed verified offer URLs only; documented safe live invocation in `docs/seo/BING-SUBMISSIONS.md`.
- **Dev-server fix**: Added the 4 new `data/*.json` imports to the dev-only `!isProd && ?import` allowlist in `src/lib/server/createApp.ts` so `OfferDetailPage.tsx` loads cleanly in Vite dev mode.

---

## Phase 2 — Unique Data, Relevance Links, Multimodal Collections & Report v2 (2026-12-20)

- **Deduplication & relevance linking**: Eliminated all `27` exact duplicate descriptions (`exact_dup_desc=0` across all 4 templates). Replaced alphabetical/hash-offset neighbors with relevance-based related offers + same-category 24-inlink crawl ring (`src/lib/seo/relatedOffers.ts`, `0` orphans).
- **Offer history & structured fields**: Added `scripts/build-offer-history.ts` + `src/lib/seo/offerHistory.ts` (`GIT=NO`-safe `data/offer-history.json`). Added optional structured fields (`rpm`, `rpd`, `tpm`, `tpd`, `context`, `phone_verification`, `id_kyc`, `waitlist`, `commercial_use`, `end_date`, `region_limits`, `evidence_type`, `last_changed`), conservative AI backfill (`132` records across `7` files), and prioritized `8,468`-row `data/gaps.csv`.
- **Multimodal collections (`16` total)**: Added `free-image-generation-apis`, `free-audio-speech-apis`, and `free-embedding-apis` with custom OG cards.
- **MCP enrichment workflow**: Added `scripts/enrich-mcp-repos.ts`, `.github/workflows/enrich-mcp.yml`, and sidecar `data/enrichment/mcp-github-meta.json`.
- **Report v2**: Upgraded `/reports/free-tier-state-2026` with inline CSP-safe `<svg>` charts, `Dataset` JSON-LD, `"How to cite"`, and `_data/free-tier-state-2026.{json,csv}`. Recorded open data-licensing decision **D9** in `docs/seo/DECISIONS.md`.

---

## Phase 1 — Technical SEO Hygiene, Trust & Targeted OG Cards (2026-12-20)

- Archived `public/assets/aistudio/` into `docs/archive/aistudio/` and added automatic post-build stripping of `dist-pages/assets/aistudio` in `scripts/build-pages.ts`.
- Fixed FAQ polarity contradictions, description clamping at sentence boundaries, and title formatting.
- Kept `FreeStack` globally and in `Organization` JSON-LD; added named maintainer `Aniket Kolsepatil` (`https://github.com/aniketkolse`) on `/about` and `/methodology`.
- Implemented `src/lib/seo/qualityTier.ts` with feature flag `QUALITY_TIER_NOINDEX=OFF` (default off pending GSC evaluation).
- Focused `free-llm-apis` strictly on text/chat/reasoning LLM APIs (multimodal offers split into dedicated collections in Phase 2).
- Generated `227` targeted static build-time OG PNGs (`< 300 KB` each) for home, report, categories/collections, and top offers.
