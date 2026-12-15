# FreeStack SEO Implementation Report

- **Date:** 2026-12-16 (initial audit 2026-12-15; §9 addendum workstreams completed 2026-12-16)
- **Scope:** Implementation of `FREESTACK_SEO_IMPLEMENTATION_BRIEF.md` against the FreeStack repository (`https://github.com/aniketkolse/FreeStack`), plus the §9 hardening workstreams (canonical host consolidation, sitemap index split, `needs_review` promotion audit).
- **Production origin:** `https://thefreestack.com` (Cloudflare Pages project `freestack`, branch `main`).
- **Status:** repository work complete and verified locally (139/139 tests, full build gate green). Nothing pushed or deployed.

---

## 1. Repository audit

- **Framework/router version:** React 19 + Vite 8 (rolldown) + TypeScript, custom client router (`src/lib/router/useRouter.ts`); Express 5.3.0 for server mode; static pre-render via `scripts/build-pages.ts`. **Not Next.js** — the brief's Next.js assumptions (metadata API, `generateStaticParams`, `sitemap.ts`) do not exist in this repo and were translated to this stack rather than ported.
- **Existing SEO implementation:** per-route `<title>`/description/robots/canonical/OG/Twitter + JSON-LD built in `src/lib/server/htmlMeta.ts`; SSR HTML bodies in `src/lib/server/ssrSnapshot.ts`; sitemap/robots/llms/ai-catalog/ARD/brand-facts served from `src/lib/server/createApp.ts` and emitted statically by `scripts/build-pages.ts`; crawl-controlling `functions/_middleware.js` and generated `_headers`.
- **Existing data sources:** `data/offers/<category>/*.json` (8,459 offers), `data/categories.json` (11), `data/sources/registry.json`, `data/site-facts.json` (counts + brand descriptions), `src/lib/seo/collections.ts` (13 curated collections), `src/lib/verification/editorialPolicy.ts`.
- **Production domain/origin:** `https://thefreestack.com`; canonicalization driven by validated `SITE_URL` with an allowlist, never the raw `Host` header.
- **Main issues found:**
  1. **Stale quoted counts (P0).** `8,400+` was hard-coded in the homepage, `/explore`, and `/about` metadata, the client SPA title in `src/App.tsx`, `index.html`, plus `/collections`, the no-credit-card collection blurb, the homepage FAQ, `/collections` index copy, and the legal centre. The catalog holds **8,459** offers, so the advertised total was wrong on every surface a crawler or model reads.
  2. **`site-facts.json` disagreed with itself.** `brand.oneLineSummary` said 8,458 while `catalogMetrics.totalOffers` said 8,459; `prerenderedHtmlPages` said 8,667 while the build emits 8,669.
  3. **No automated guard on quoted counts.** Tests asserted `site-facts.totalOffers === catalog length` but nothing tied the *copy* or the static shell to the catalog, so a data refresh could silently ship a stale claim again.
  4. **README / CITATION.cff / DEPLOY.md** carried the same stale totals (8,458 / 8,262 / 8,430 / 8,667 / "125 tests" / "12 collections") — the surfaces most likely to be quoted by GitHub search and LLMs.
  5. **Weak knowledge-graph node.** The home `Organization` node had no `knowsAbout` or `contactPoint`.

---

## 2. Changes made

### 2.1 This session

| Area | Files changed | What changed | Why |
| :--- | :--- | :--- | :--- |
| Typed copy source | `src/lib/seo/catalogStats.ts` (new) | Added `CATALOG_TOTAL_OFFERS` (8,459), `CATALOG_VERIFIED_OFFERS` (8,263), `CATALOG_NEEDS_REVIEW_OFFERS` (196), `CATALOG_NO_CARD_OFFERS` (8,431), `formatCatalogCount`, and the home/explore title+description builders | One place for every quoted count instead of literals scattered across pages |
| Route metadata | `src/lib/server/htmlMeta.ts` | Home/`/explore`/`/about` title+description now derive from `catalogStats`; exported `STATIC_ROUTES`; added `knowsAbout` (from the live category list) and `contactPoint` to the `Organization` node | Removes stale copy; strengthens the entity/knowledge-graph signal with real data only |
| Client titles | `src/App.tsx` | SPA `document.title` for home and `/explore` reuses the same constants | SSR and post-hydration titles can no longer diverge |
| FAQ + collections copy | `src/lib/seo/faqs.ts`, `src/lib/seo/collections.ts` | No-card FAQ answer and the no-credit-card collection description interpolate the counts | Same accuracy guarantee in JSON-LD and visible copy |
| Page copy | `src/pages/HomePage.tsx`, `src/pages/CollectionsIndexPage.tsx`, `src/pages/LegalCenterPage.tsx` | Replaced hard-coded `8,400+`/`8,430+` with catalog-derived values (HomePage uses the existing bootstrap `NO_CREDIT_CARD_OFFERS_COUNT`) | Visible prose matches structured data |
| Static shell | `index.html` | `8,400+` → `8,459` in title, description, OG/Twitter title/description, and both image `alt` strings | Pre-hydration document no longer advertises a stale total |
| Machine facts | `data/site-facts.json` | `oneLineSummary` 8,458 → 8,459; `prerenderedHtmlPages` 8,667 → 8,669 | The single source of truth stopped contradicting itself |
| Regression tests | `src/lib/server/seoAndAiVisibility.test.ts` | 4 new tests (see §4) + sitemap parity loop over `STATIC_ROUTES` | Locks counts, uniqueness, FAQ honesty, and sitemap/indexability parity |
| Public docs | `README.md`, `CITATION.cff`, `DEPLOY.md`, `public/manifest.webmanifest`, `docs/seo/*` | Counts corrected to 8,459 / 8,263 / 8,431 / 8,669, collections 12 → 13, tests 125 → 136, file count 10,344 → 10,346, sitemap URL claim `8,600+` → `8,400+`; competitor snapshot's schema list updated from `SoftwareApplication` to `WebPage` | Removes stale claims from the surfaces AI models, GitHub search, and reviewers quote |
| AI measurement | `docs/seo/AI-CITATION-METHODOLOGY.md` (new) | Panel, platforms, cadence, scoring, citation-safe claims, honest limits | Makes AI citation share measurable and non-overclaiming |

### 2.2 Previously implemented, re-verified in this audit

| Area | Files | Verified behaviour |
| :--- | :--- | :--- |
| SSR semantic HTML | `src/lib/server/ssrSnapshot.ts` | Every indexable route ships one `<h1>`, ≥300 words, ≥15 internal links wrapped in `.fs-ssr-only` |
| Schema | `src/lib/server/htmlMeta.ts` | `WebSite` + `Organization` + `FAQPage` on home; `CollectionPage` + `ItemList` + `BreadcrumbList` on hubs; `WebPage` + provider `Organization` + `BreadcrumbList` + `FAQPage` (verified only) on offers |
| Sitemap honesty | `src/lib/server/createApp.ts`, `scripts/build-pages.ts` | `needs_review` offers and `/explore` excluded; `lastmod` only from traceable per-route dates; paginated pages omit `lastmod` |
| Crawl controls | `functions/_middleware.js`, generated `_headers` | 404 → `X-Robots-Tag: noindex, follow`; query-string HTML variants noindexed with clean canonicals |
| Discovery files | `src/lib/server/createApp.ts` | `robots.txt` (15 AI bots + `Content-Signal`, no `Disallow`), `sitemap.xml`, `llms.txt`, `llms-full.txt`, `/.well-known/ai-catalog.json`, `/.well-known/ard.json`, `brand-facts.json`, `security.txt` |
| Perf budgets | `scripts/perf-check.ts`, `.github/workflows/ci.yml` | `perf:check` and `perf:pages` are blocking CI steps |

---

## 3. Route indexability policy

| Route pattern | Policy | Reason |
| :--- | :--- | :--- |
| `/` | `index, follow` | Head term; `WebSite` + `Organization` + homepage FAQ |
| `/categories`, `/collections`, `/learning`, `/students`, `/about`, `/privacy`, `/privacy-requests`, `/terms` | `index, follow`, unique title + description | Evergreen hubs with unique intent |
| `/category/:slug` | `index, follow` | Hub with generated 120–180 word intro, FAQ, real counts |
| `/category/:slug/page/:n` (n ≥ 2) | `index, follow`, self-canonical, `rel="prev"`/`rel="next"` | Deep links must stay reachable; no fabricated `lastmod` |
| `/collections/:slug` | `index, follow` | Constraint pages (no-card, no-API-key, CORS, free LLM, MCP runtimes, databases, always-free, students) |
| `/offer/:slug` (verified) | `index, follow`; `WebPage` + provider `Organization` + `BreadcrumbList` + `FAQPage` | Long-tail "is X free / does X need a card / what are X's limits" answers |
| `/offer/:slug` (`needs_review`) | `noindex, follow`; no FAQ schema; excluded from sitemap | Unverified — not presented as verified |
| `/explore`, `/search`, `/saved`, `/design-system` | `noindex, follow`; excluded from sitemap | Utility/filter surfaces and internal reference |
| Query-string variants of indexable HTML | `noindex, follow`, clean canonical retained | Prevents duplicate index bloat |
| `/go/:slug` | `noindex, nofollow`, `Cache-Control: no-store` | Outbound redirect |
| `/api/*`, `/_data/*` | `X-Robots-Tag: noindex, nofollow` | Machine data |
| `/index.html`, `/category/:slug/page/1`, trailing-slash URLs | `301` to the canonical form | Duplicate consolidation |
| 404 | HTTP 404, `noindex, follow`, no canonical | Honest status |

---

## 4. Validation

All results below are from this machine on 2026-12-16 (final gate after the §9 hardening workstreams); nothing is copied from an earlier run.

- **Tests:** `npm test` → **139 passed / 139**, 15 suites, 0 failed. Includes:
  - counts parity across `catalogStats` ↔ catalog ↔ `site-facts.json` ↔ `index.html` shell;
  - home/explore/about copy quotes the current total and contains no stale `8,4xx`;
  - unique title **and** description for every indexable static, category, and collection route;
  - no `FAQPage` on `/about`, `/privacy`, `/terms`;
  - sitemap parity loop: every `indexable` static route present, every `noindex` static route absent;
  - single-origin host matrix: apex serves 200, `www`/legacy hosts 301 to the canonical origin (Express + Pages middleware), forged hosts never reflected;
  - sitemap index children partition exactly the verified offer set, freshest-first, with index `<lastmod>` equal to each child's newest real date.
- **Typecheck / lint:** `npm run lint` (`tsc --noEmit`) → clean.
- **Build:** `npm run build` → success. `npm run build:pages` → **8,669 pre-rendered HTML pages**, 200 detail shards, 10,350 / 20,000 files, 357.9 MB, 140.9 s.
- **Sitemap validation:** built `dist-pages/sitemap.xml` is a sitemap **index** over `sitemaps/pages.xml` (205 URLs), `offers-mcp.xml` (5,001), `offers-apis.xml` (2,231), `offers-rest.xml` (1,033) — **8,470** URLs total (8,669 pages − 194 `needs_review` − 4 noindex statics − `404.html`). Build-time single-origin assertion passes for every pre-rendered canonical and sitemap `<loc>`; parity test passes for all static routes; needs_review and `/explore` absent from every child.
- **Robots validation:** `Content-Signal: search=yes, ai-input=yes, ai-train=no` in the wildcard group and all named groups (≥16 occurrences); no `Disallow`; 15 AI bots plus Googlebot/Bingbot/Applebot explicitly named; `Sitemap:` present.
- **Canonical checks:** built `dist-pages/index.html` → `<link rel="canonical" href="https://thefreestack.com/" />`; `/explore` → self-canonical with `<meta name="robots" content="noindex, follow">`; test suite covers `/index.html` 301, trailing-slash 301s, and `/category/:slug/page/1` 301.
- **Server HTML checks:** one `<h1>` per indexable route, ≥300 words, ≥15 internal links, `alt` on every image, `.fs-ssr-only` wrapper — all asserted in tests.
- **Structured data checks:** exactly one `application/ld+json` block per route on the sampled routes; JSON parses; `@context` is `https://schema.org`; offer pages never emit `SoftwareApplication` or `$0` `Offer`; `needs_review` offers emit no `FAQPage`; ARD manifest passes its URN/media-type/`representativeQueries` conformance assertions; `ai-catalog.json` is itself valid ARD 1.0.
- **Data validation:** `npm run validate:data` → 11 categories, 8,459 files, **8,265 verified / 194 needs_review / 0 unverified**, 8,431 no-card, 15,452 cited claims (6,125 high confidence), all Section 9 checks passed.
- **Internal linking:** `npm run check:internal-links` → 8,459 / 8,459 offers have at least one SSR inlink; **0 orphan pages**.
- **Performance:** `npm run perf:pages` → PASS (entry JS 113.61/150 KB gzip, total CSS 13.07/40 KB, largest chunk 113.61/250 KB, largest route HTML 21.42/25 KB gzip with 0/8,670 over, largest detail bucket 41.5/100 KB, catalog-index 10.4 MB / 12 MB guard). `npm run perf:check` → PASS (home first-load JS 113.42/150 KB, home data payload 2.89/100 KB, fonts 73.83/100 KB, max logo 4,987/5,120 B).
- **Representative URLs tested:** `https://thefreestack.com/`, `/explore`, `/categories`, `/collections`, `/collections/no-credit-card`, `/category/mcp`, `/category/mcp/page/2`, `/category/mcp/page/97`, `/category/apis-integrations/page/47`, `/offer/google-ai-studio-gemini-free`, `/offer/<needs_review slug>`, `/about`, `/privacy`, `/privacy-requests`, `/terms`, `/learning`, `/students`, `/design-system`, `/search`, `/saved`, `/404`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, `/.well-known/ai-catalog.json`, `/.well-known/ard.json`, `/.well-known/brand-facts.json`, `/api/health`, `/api/quality-report`, `/go/<slug>`, `/index.html`, `/category/mcp/`.

---

## 5. Not changed / not applicable

- **Hreflang status:** **Not applicable.** The site is single-locale (`<html lang="en">`), has no translated URLs and no regional variants. Adding self-referential hreflang would add markup without changing indexing, so it is documented as intentionally absent rather than implemented.
- **AI-specific files status:** present and verified — `/robots.txt` (AI bots allowed, `Content-Signal: ai-train=no`), `/llms.txt`, `/llms-full.txt`, `/.well-known/ai-catalog.json`, `/.well-known/ard.json`, `/.well-known/brand-facts.json`. `llms.txt` is treated as a discovery convenience; no ranking claim is made for it, and it is not counted as an AI citation.
- **Structured data intentionally omitted:**
  - no `$0`/free `Offer` schema — FreeStack is a directory; it does not sell or give away the listed products, so a price node would be false;
  - no blanket `SoftwareApplication` on offers (resource types include APIs, cloud tiers, databases, courses);
  - no `aggregateRating` or `Review` — no verified review data exists;
  - no `HowTo`;
  - no `SearchAction`/sitelinks searchbox — the searchbox is retired and `/search` is `noindex`.
  - `FAQPage` JSON-LD is kept only where the same Q&A is visible on the page; Google retired FAQ rich results on 2026-05-07, so it is maintained as machine-readable information, not as a rich-result bid.
- **Features not applicable:** no CMS, no user accounts, no comments, no paid placements, no affiliate links — so no CMS indexing rules, no gated-content directives, and no sponsored/nofollow link handling were needed. Outbound provider links are followed; no blanket `nofollow` was added.
- **Design:** no visual redesign, no token, colour, or layout changes. All edits are string/count substitutions and additive JSON-LD fields.

---

## 6. Remaining manual tasks

Repository work is done; these need a human with account access and are **not** verified here.

- **Cloudflare (blocking):** the temporary Access application (`57a99e6e-a8a8-45b2-9e2a-7546a0cd6e33`) returns `302` to a login page for non-browser clients until deleted at **2026-12-16 14:30 IST**. Every crawler, including all 15 AI bots, is blocked until then. Delete it, then run the bot user-agent / `curl` matrix against `/`, `/robots.txt`, `/sitemap.xml`, and one `/offer/` page.
- **Search Console:** verify the `thefreestack.com` domain property (Cloudflare DNS TXT), submit `https://thefreestack.com/sitemap.xml`, request indexing for home, `/collections/no-credit-card`, one category, and one offer.
- **Bing Webmaster Tools:** import from Search Console; submit the sitemap. Bing feeds ChatGPT Search and Copilot.
- **IndexNow / Crawler Hints:** submit the 8,470 canonical URLs after the Access lock is removed (the sitemap index makes per-section resubmission possible: `pages.xml` for hubs, `offers-mcp.xml`/`offers-apis.xml`/`offers-rest.xml` for offers).
- **Canonical host matrix:** after the Access lock is deleted, run `npm run check:canonical-hosts` (apex 200; `www` + legacy hosts 301 to apex with path+query preserved; forged `Host` never reflected). In Cloudflare, keep the `www`→apex Redirect Rule (and per-legacy-host rules if those domains stay attached; detaching them is cleaner) — see `DEPLOY.md` Step 2.
- **Analytics:** no analytics are installed (0 cookies, 0 third-party trackers is a product claim). Any monitoring must be privacy-preserving and must not break that claim; decide and document the choice.
- **GitHub:** set the repo homepage to `https://thefreestack.com` (currently points at a stale `ai.studio` URL), publish the launch release, and confirm GitHub About/topics.
- **Verification backlog:** 194 offers remain `needs_review` (noindex, out of sitemap). The 2026-12-15 explicit-statement audit (`docs/seo/needs-review-audit.json`) fetched every one's official pages: 38 had no explicit free-access statement, 155 were unreachable/blocked to an honest bot fetcher (82 HTTP 403 walls), 1 candidate was review-excluded (quote described a different service). Further promotions need manual/browser verification per offer — see §9.
- **AI citation baseline:** run the first panel in `docs/seo/AI-CITATION-METHODOLOGY.md` and create `docs/seo/ai-citation-log.csv`.

---

## 7. Risks and next priorities

- **Critical:** crawler access is still blocked by the Cloudflare Access application. No SEO or AI-visibility work has any effect until it is deleted.
- **High (mitigated in code, residual is operational):** 8,459 pages depend on a single canonical origin. The request Host is now never trusted (validated `SITE_URL` only; apex default in production), known `www`/legacy hosts 301 to the canonical origin in both Express and the Pages middleware, and `build:pages` fails if any pre-rendered canonical or sitemap `<loc>` leaves the canonical origin. Residual: the Cloudflare dashboard `www` Redirect Rule and the launch-day `check:canonical-hosts` run still need a human.
- **High (mitigated, watch telemetry):** the `mcp` category has 5,001 offers (~105 pages of 48). Crawl depth was never the issue (every page links every page); prioritization was. The sitemap is now an index of per-section children (`offers-mcp.xml` standalone, offers freshest-first), so crawl budget and change detection work per section. Watch Search Console's "Discovered – currently not indexed" for `/category/mcp/page/*` after launch.
- **Medium:** counts drift as the catalog grows. This is now guarded by `seoAndAiVisibility.test.ts`, which fails the suite when copy, `site-facts.json`, and the catalog disagree — the fix is to update `catalogStats.ts` and `site-facts.json` together.
- **Medium:** AI mention/citation share is unmeasured. The methodology is written, but no baseline exists until the first panel runs post-launch.
- **Medium:** historical `docs/seo/*` reports (audit, implementation, competitor research, keyword map, third-party audit) had their counts refreshed to `2026-12-16` values so they no longer contradict the live site; their qualitative findings and measurements remain dated point-in-time snapshots, not current measurements.
- **Low:** promoting `needs_review` offers is no longer a cheap automated win: the explicit-statement audit promoted only 2 of 196, because most provider pages are bot-blocked (403) or carry no explicit free statement in fetcher-visible HTML. The remaining 194 now carry dated audit-outcome notes; any further coverage win requires per-offer manual verification (browser session) — prioritize high-demand queries first.

---

## 8. Anti-pattern compliance (brief §10)

Not implemented, by design: no doorway or thin programmatic pages (every offer page carries per-listing evidence, limits, and FAQ); no keyword stuffing; no fake or invented schema; no fabricated ratings, reviews, quotas, or card rules; no link schemes; no blanket `nofollow` on outbound links; no paid or affiliate links; no `llms.txt`-as-ranking claims; no `index`-ing of unverified (`needs_review`) listings; no ranking guarantees in any copy or doc.

---

## 9. Addendum — post-audit hardening (2026-12-16)

Three workstreams followed the audit above. Local commits only; nothing pushed or deployed.

### A. Single-origin canonicalization

- **Problem:** in Express mode without `SITE_URL`, four domains (`thefreestack.com`, `freestack.ai.studio`, `freestack.io`, `freestack.dev`) each self-canonicalized and `www` served a duplicate 200 — one missing env var away from splitting signals across four origins.
- **Fix:** the request Host is never trusted for origin resolution. Canonicals, `robots.txt`, sitemap and discovery documents always use the validated `SITE_URL` (apex `https://thefreestack.com` by default in production). Known `www`/legacy production hosts **301** to the canonical origin preserving path+query, in both Express (`src/lib/server/createApp.ts`) and the Cloudflare Pages middleware (`functions/_middleware.js`); unknown hosts serve 200 with the canonical origin (host-poisoning defence unchanged, still tested).
- **Build guard:** `scripts/build-pages.ts` now fails the build if any pre-rendered canonical or sitemap `<loc>` leaves the canonical origin.
- **Launch tooling:** `scripts/check-canonical-hosts.ts` (`npm run check:canonical-hosts`) runs the live host matrix; `DEPLOY.md` Step 2 codifies the dashboard Redirect Rules (detaching legacy domains is cleaner and is reported as WARN, not FAIL, by the script).

### B. Sitemap index split (MCP crawl prioritization)

- **Problem:** one 8,468-URL `urlset` in file order — no prioritization or per-section change detection for the 5,001-offer `mcp` category (~105 pages at 48/page). Crawl depth itself was fine (every paginated page links every other page).
- **Fix:** `/sitemap.xml` is now a `<sitemapindex>` over `sitemaps/pages.xml` (205 URLs: hubs, collections, categories, **all** pagination), `offers-mcp.xml` (5,001), `offers-apis.xml` (2,231), `offers-rest.xml` (1,033). Offers are sorted freshest-first (effective date descending, undated last) inside each child; each child's index `<lastmod>` is its newest real date; paginated pages still omit `lastmod`. Page size (48) unchanged — raising it would churn indexed `/page/n` URLs and breach the route-HTML budget.
- **Verified:** children partition exactly the verified-offer set (no `needs_review`, no duplicates, category-pure) — asserted in tests; built output spot-checked (`build:pages` single-origin assertion counted 8,470 URLs).

### C. `needs_review` promotion audit (explicit statement only)

- **Method:** `scripts/audit-needs-review.ts` fetched all 196 offers' own official/pricing/docs URLs with an honest bot UA and extracted only declarative verbatim free-access sentences (trial language, FAQ questions and short fragments excluded). Two full runs produced identical results: **38** fetched with no explicit statement, **155** unreachable/blocked (82 HTTP 403 bot walls dominate), **3** machine candidates.
- **Review outcome:** 2 promoted with high-confidence verbatim claims — `mistral-large-3-ministral-la-plateforme` (Mistral pricing page, "Free plan" statement) and `mmo-games-games-comics-api` (MMOBomb API page, "free to use without restrictions"). 1 review-excluded: `auregistre-open-data-api` (candidate quote describes `recherche-entreprises`, a different service). Applied by `scripts/promote-needs-review.ts` (dry-run default; exclusions recorded in-script).
- **Result:** verified 8,263 → **8,265**, `needs_review` 196 → **194**, claims 15,450 → **15,452** (6,125 high). Every remaining offer carries a dated audit-outcome note; none was promoted on reachability alone. Full machine report: `docs/seo/needs-review-audit.json`.
- **Honest limit:** the remaining backlog is mostly bot-protected provider sites. Further promotions require per-offer manual (browser) verification — the audit scripts make that a review-and-patch loop, not a bulk flip.
