# Screaming Frog SEO Audit Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix every Issue and High/Medium Warning from the 2026-12-20 Screaming Frog crawl of https://thefreestack.com at its template/root-cause level, verify against a fresh build, and leave a ranked growth roadmap — without harming crawlability, indexation, catalog counts, or earned SEO/GEO/AEO surfaces.

**Architecture:** Inventory the exports with saved scripts (never bulk-load CSVs into context), map each issue to the Vite/React + Express-parity + Cloudflare Pages SSG codebase (head/meta in `index.html`/`src/lib/server/htmlMeta.ts`, pre-render in `scripts/build-pages.ts`, edge rules in `functions/_middleware.js` `_headers`/`_redirects`), fix templates, then verify by scanning `dist-pages/` output plus the existing lint/test/validate gates.

**Tech Stack:** TypeScript, React + Vite, Express parity server (`src/lib/server/createApp.ts`), Cloudflare Pages (`functions/_middleware.js`, generated `_headers`/`_routes.json`/`_redirects`/`sitemap.xml`/`robots.txt`), Python stdlib scripts for export analysis (in gitignored `seo-audit/scripts/`).

**Spec:** User prompt dated 2026-12-20 (Phases 0–5) + exports at `G:\Mobile\DE - PYQ\` (`issues_overview_report.csv`, `issues_overview_report_all.csv`, crawl dir `2026.12.20.00.13.54/`).

## Global Constraints

- Branch `seo-audit-fixes`; commit after each fix group; never commit secrets/`.env`, `seo-audit/`, or the reports folder (all gitignored).
- Never invent facts: titles/descriptions/alt/schema come only from repo data (offer names, categories, descriptions, evidence quotas). No fake ratings/reviews/prices/"free" claims. No keyword stuffing, cloaking, doorway/thin scaled pages, or schema not matching visible content.
- Never break URLs: no URL change/removal without 301 + updated internal links/canonical/sitemap. Never noindex/robots-block a page that should rank. Catalog counts in `catalogStats.ts`/`site-facts.json`/`index.html`/manifest must stay in parity (current truth: 8,467 total · 8,271 verified · 196 needs_review · 8,437 no-card · 8,711 pre-rendered pages).
- Preserve deliberate states: `/explore` noindex (DECISIONS D2), `needs_review` offer pages noindex, Content-Signal robots policy (`ai-train=no, search=yes, ai-input=yes`), Markdown negotiation for clean URLs only, Email Obfuscation OFF, cookieless analytics/no GA. Do not "fix" these — document as expected/false-positive with evidence.
- Do not change design/branding/functionality unless an audit issue requires it. Keep changes minimal and consistent with existing patterns.
- Update local gitignored `FreeStack-memory.md` after changes/pulls; never commit it.
- Owner-only items (GSC/Bing verification, deploy + re-crawl, account logins, distribution) go to `seo-audit/07-owner-decisions-and-manual-tasks.md`; take safest default and continue.
- Mark "Fixed" only after build-output verification. Screaming Frog thresholds (60-char titles, 155-char descriptions, image `title` attributes) are heuristics — fix only where they evidence a real user/SEO problem, and say so where they do not.

## Review Focus

- Title/meta length fixes must not truncate meaning mid-thought or drop the primary keyword/brand; offer titles derive from offer names — very long tool names may legitimately exceed 60 chars.
- H2 "duplicate/multiple" flags on hub/category templates may be intentional repeated section labels — verify visible headings before flattening (`h2_multiple` ≠ bug by itself).
- Missing security headers on ~269 URLs: identify which template/path class lacks them (likely a specific asset/redirect class bypassing `_headers`) before touching the global header set — a blanket change could break CSP/hash assumptions.
- `images_missing_image_title` is not a Google requirement (alt text is); adding `title` attributes everywhere would be noise — fix missing `alt` only, document the rest.
- Any sitemap/canonical/title change risks dropping indexed URLs on a 1-week-old site; every change must keep the affected URL 200 + indexable + self-canonical, and be re-checkable post-deploy.

---

### Task 1: Recon + inventory + issue register

**Files:**
- Create: `seo-audit/00-site-recon.md`, `seo-audit/01-issue-register.md`, `seo-audit/PROGRESS.md`, `seo-audit/scripts/inventory.py`
- Modify: `.gitignore` (add `seo-audit/`, `screaming-frog-reports/`)

**Interfaces:**
- Consumes: exports under `G:\Mobile\DE - PYQ\` (overview CSVs as master index; crawl-dir per-issue CSVs).
- Produces: `01-issue-register.md` rows `ID | Category | Issue | Type | Priority | # URLs | ≤3 example URLs | Root cause (file) | Fix plan | Status` consumed by Tasks 2–8.

- [ ] Step 1: Write `seo-audit/scripts/inventory.py` (stdlib csv/os only): for each export file record name, bytes, line count, header; parse both overview CSVs into `seo-audit/inventory-overview.json` (issue, type, priority, URLs, %); for each `issues_reports/*.csv` record row count + up to 3 example URLs into the same JSON. Print only a ≤25-line summary to stdout.
- [ ] Step 2: Run it; confirm row counts match `wc -l` spot-checks on the two overview files.
- [ ] Step 3: Write `00-site-recon.md` (stack, rendering, hosting, head/SEO helpers, sitemap/robots/schema/image/link/404/redirect locations, template→file map) from `package.json`, `index.html`, `htmlMeta.ts`, `build-pages.ts`, `createApp.ts`, `_middleware.js`, `DEPLOY.md`.
- [ ] Step 4: Build `01-issue-register.md` from the overview + per-issue files, ordered (a) crawl/indexation (b) broken/redirect (c) on-page (d) structure/linking (e) performance (f) polish; mark false positives/expected states with evidence.
- [ ] Step 5: Commit `.gitignore` + this plan (`chore(seo): branch setup, plan, gitignore audit workspace`).

### Task 2: Parallel root-cause mapping (read-only subagents)

**Files:**
- Create: `seo-audit/findings/technical.md`, `content.md`, `schema-sitemap.md`, `perf-security.md`

**Interfaces:**
- Consumes: `01-issue-register.md`, recon file map.
- Produces: per-domain root-cause file:line references; no code edits (avoids conflicts). Main session integrates and fixes.

- [ ] Step 1: Dispatch 4 subagents in parallel: (a) seo-technical — crawl/index/redirect/canonical/robots/directives/pagination/security headers; (b) seo-content — titles/meta/H1/H2/content/readability/images-alt; (c) seo-schema — structured data + sitemap files; (d) seo-performance/geo read-only — pagespeed/AI-crawler/llms signals + which paths lack security headers.
- [ ] Step 2: Merge findings into the register's Root cause column; resolve contradictions against source code directly.

### Task 3: Fix group A — crawlability, indexation, redirects, headers

**Files (expected, confirmed by Task 2):**
- Modify: `scripts/build-pages.ts` (`_headers`, `_redirects`, `_routes.json`, sitemap/robots emission), `functions/_middleware.js`, `src/lib/server/createApp.ts` (parity), `src/lib/server/htmlMeta.ts` (canonical/robots)
- Test: `npm run verify` (lint + 155 tests + validate:data + build) + scan script (Task 7)

- [ ] Step 1: For each register item in scope, write/extend the smallest failing assertion first (existing test suite pattern in `tests/`).
- [ ] Step 2: Fix root cause in the template/generator, identically in Pages + Express parity where both serve the surface.
- [ ] Step 3: Run targeted tests, then `npm run lint && npm test`.
- [ ] Step 4: Commit `fix(seo): <group A summary> (SF 2026-12-20)`.

### Task 4: Fix group B — on-page titles, meta, headings, image alt

**Files (expected):**
- Modify: `src/lib/server/htmlMeta.ts` (title/meta templates), offer/category/collection page components under `src/pages/`, `src/components/` image/link components, catalog-derived copy helpers
- Test: existing SEO/meta tests + Task 7 scan (unique titles/metas, length distribution, one H1, alt presence)

- [ ] Step 1: Reproduce each class (duplicate/over-length title or meta, missing dup H1/H2 misuse, missing alt) from build output samples — not from CSV dumps.
- [ ] Step 2: Fix via templates/data only; copy strictly from existing catalog fields. Long legitimate tool names stay; fix only truncation/duplication/missing-brand patterns.
- [ ] Step 3: Verify with tests + build scan; update register statuses.
- [ ] Step 4: Commit `fix(seo): <group B summary> (SF 2026-12-20)`.

### Task 5: Fix group C — schema, sitemap, cheap opportunities

**Files (expected):**
- Modify: `src/lib/server/htmlMeta.ts` (JSON-LD builders), `scripts/build-pages.ts` (sitemap emission incl. `images_sitemap` artifact if real)
- Test: JSON-LD parse check in Task 7 scan; schema tests

- [ ] Step 1: Validate every JSON-LD type against visible content; fix errors/warnings flagged in `structured_data_all`/`validation_all`; add only missing truthful types (BreadcrumbList/CollectionPage/ItemList/WebApplication with verifiable fields only — no ratings).
- [ ] Step 2: Confirm sitemap = only 200/indexable/canonical URLs, accurate per-page `lastmod` where data exists; no orphan/redirect entries.
- [ ] Step 3: Cheap Opportunities only (e.g. missing OG/Twitter fields if evidenced); skip Low items with written reason in register.
- [ ] Step 4: Commit `fix(seo): <group C summary> (SF 2026-12-20)`.

### Task 6: Growth layer (docs + at most opportunistic template wins)

**Files:**
- Create: `seo-audit/03-keyword-map.md`, `seo-audit/04-competitor-gap.md`, `seo-audit/07-owner-decisions-and-manual-tasks.md`
- Modify: code only if Task 2/Phase-1 evidence shows a missing template-level element (answer-first block, breadcrumbs, related-tools module) — otherwise roadmap only, max 3 pilots, no thin pages.

- [ ] Step 1: Keyword/intent map per template from page content + SF data; volumes marked `unknown` unless evidenced.
- [ ] Step 2: Light competitor benchmark (freestack.co.uk, parix.ai/free-ai-tools, aitoptools.com, mrfreetools.com, free.tools, freestack.tools) respecting robots.txt; prioritized build list.
- [ ] Step 3: Verify robots AI-crawler policy against live robots.txt (already: search/AI-input allowed, ai-train=no); log as owner policy choice, change nothing without evidence of harm.
- [ ] Step 4: Owner checklist: GSC/Bing verify + sitemap submit, request indexing, deploy, SF re-crawl compare, README/repo polish, distribution/backlink plan, weekly monitoring.

### Task 7: Verify — build scan + gates + Lighthouse sample

**Files:**
- Create: `seo-audit/scripts/verify_build.py`, `seo-audit/06-verification.md`
- Modify: `seo-audit/01-issue-register.md` (final statuses), `seo-audit/PROGRESS.md`

- [ ] Step 1: `npm run build:pages` (+ `npm run verify`); fix errors.
- [ ] Step 2: `verify_build.py` over `dist-pages/`: exactly one title/H1/meta-description/canonical per sampled page class, uniqueness + length stats, no internal link to 404/redirect target, image alt coverage, JSON-LD parses, sitemap entries 200/indexable/canonical (against local files), robots valid, no `http://` mixed content in HTML.
- [ ] Step 3: Lighthouse (local or PSI) on home + one page per template; record scores; keep only measured wins, byte-identical SEO surfaces where perf unrelated.
- [ ] Step 4: Write before/after per issue ID in `06-verification.md`; list post-deploy re-check URLs.

### Task 8: Final report + memory + handoff

**Files:**
- Create: `seo-audit/FINAL-REPORT.md`
- Modify: `FreeStack-memory.md` (local, gitignored — dated change-log entry), `seo-audit/PROGRESS.md`

- [ ] Step 1: FINAL-REPORT: found/fixed/left, per-item status (Fixed/Partial/Needs owner/Won't fix + reason), files changed by purpose, full redirect map (expected: empty), top 10 next actions by impact.
- [ ] Step 2: Fresh whole-branch review (code-reviewer subagent); fix Critical/Important findings with RED→GREEN tests; defer minors in writing.
- [ ] Step 3: Update memory blueprint; final `git status`/`git log --oneline main..HEAD` evidence; report branch + re-check URL list. No push/merge without owner approval (finishing-a-development-branch).
