# FreeStack — SEO Decision Log

Decisions recorded per the Search Visibility Master Spec (§4 Phase 0.4, P0-4,
P0-6, P0-8). Update this file in place; do not fork decision docs.

## 2026-12-15 — Launch-gate decisions

### D1. `needs_review` policy (P0-4) → option (b): allowlist + noindex

The 196 `needs_review` offers (194 `apis-integrations`, 2 `ai-ml`) are **not**
human-verified before launch, so:

- Sitemap submits **verified offers only** (`buildSitemapXml` in
  `src/lib/server/createApp.ts`); duplicate slugs are emitted once.
- Non-verified offer pages carry `noindex, follow` in `htmlMeta.ts` and emit
  **no FAQPage schema** (no unverified facts asserted as structured data).
- Offer JSON-LD for every offer is now `WebPage` + `mainEntity` Organization
  (provider) instead of `SoftwareApplication` + `$0 Offer` (P0-5) — a
  third-party tool must not be marked up as our software application.

Revisit after launch: verify the 196 with evidence, then they become
indexable automatically (status flip is the only change needed).

### D2. URL ownership freeze (P0-6, spec §3)

- `/` owns the head term `free developer tools`.
- `/collections/no-credit-card` owns `free developer tools without credit card`.
- `/explore` is a **utility/filter surface, not a landing page**: `noindex,
  follow` always (meta) and excluded from the sitemap. The file still
  pre-renders and remains the primary browse destination from the UI.
  Query-string variants additionally get `X-Robots-Tag: noindex, follow`
  from `functions/_middleware.js` on Pages (P0-2 parity with Express).
- `/students` = guide/eligibility-explainer intent
  (title: “Free Student Dev Packs & Cloud Credits”); `/category/student-benefits`
  = directory head; `/collections/student-no-edu` = the no-.edu constraint
  phrase. Titles are mutually distinct; no canonicalisation needed.
- `/learning` (task phrases: “Free Coding Courses, Books & Roadmaps”) vs
  `/category/learning` (directory head) keep distinct titles.
- Category = broad head term; collection = constraint phrase, everywhere.

### D3. AI training-crawler policy (P0-8)

Recorded decision: **search/AI-input allowed, training not signalled as
welcome.** `robots.txt` keeps `Allow: /` for all crawlers plus
`Content-Signal: search=yes, ai-input=yes, ai-train=no` on every bot group
(including GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot,
Meta). Rationale: AI search citations drive discovery; bulk training reuse
of the catalog dataset is licensed separately via the open dataset/GitHub
release (AGPL-3.0), not via silent crawl consent. `Allow` ≠ training
consent; Content-Signal is a signal, not a block — revisit if dataset
licensing strategy changes.

### D4. Brand descriptor (P0-6 / §6.3)

Canonical descriptor: **“FreeStack — Verified Free Developer Tools & AI APIs
Directory”**. Used to disambiguate from `freestack.co.uk` / `freestack.tools`
in titles, Organization JSON-LD, GitHub About, and README H1. Never target
competing brands' names.

### D5. “Verified” labelling honesty (P0-6)

- Catalog counts in `data/site-facts.json` (8,458 total / 8,262 verified /
  196 needs_review / 8,430 no-card) were recounted from `data/offers/**` via
  `scripts/build-bootstrap.ts` on 2026-12-15 and match exactly.
- Public “verified” wording distinguishes **link-checked against official
  HTTPS sources (dated)** from limits quoted from those sources; remaining
  listings are labelled `needs_review` and excluded from the index (D1).
- llms.txt / llms-full.txt / ai-catalog now emit per-category **verified**
  counts (not totals) and the ai-catalog carries a `verification` block with
  method + as-of date (`EDITORIAL_POLICY.lastReviewed`).

### D6. Sitemap `lastmod` honesty (P0-8)

No fabricated dates. Only routes with a traceable own-edit/review date carry
`<lastmod>`: `/about` ← `EDITORIAL_POLICY.lastReviewed`; category hubs and
collections ← max effective date (`last_verified_at ?? updated_at`) over
their offers; paginated category pages omit `lastmod`. Other static routes
omit it. Offer `dateModified`/sitemap dates use the same shared effective-date
logic.
