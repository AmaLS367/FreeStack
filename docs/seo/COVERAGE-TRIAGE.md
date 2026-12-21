# Index coverage triage — 2026-12-21

Evidence source: GSC *Page indexing* export (`thefreestack.com-Coverage-2026-12-21`),
Bing Webmaster *Recommendations* + *Site Explorer* export, plus live verification of
the same URLs on 2026-12-21. GSC data lags ~3 days; the export ends 2026-12-18.

## Measured baseline

| Date | Impressions | Indexed | Not indexed |
|---|---|---|---|
| 2026-12-15 | 0 | – | – |
| 2026-12-16 | 51 | – | – |
| 2026-12-17 | 329 | – | – |
| 2026-12-18 | 520 | **1,236** | **106** |

Sitemap: 8,525 URLs. Indexed share ≈ 14.5% five days after first crawl. Remaining
sitemap URLs are *not yet crawled*, so they appear in neither bucket — this is an
early crawl ramp on a new domain, not a blockage.

## Dispositions

| Bucket | Pages | Disposition |
|---|---|---|
| Excluded by `noindex` | 20 | **Expected.** Live-verified `noindex, follow` on `/explore`, `/search`, `/saved`, `/design-system` (DECISIONS D2) and on all 196 `needs_review` offers (`htmlMeta.ts:1271`). The build ships **201** intentional noindex pages, so this count will rise toward 201 as crawl continues. No action. |
| Page with redirect | 3 | **Expected.** `www` → apex and `http` → apex, single-hop 301 with correct `Location`. GSC confirms user-declared canonical = Google-selected canonical (`https://thefreestack.com/`). No action; never request indexing for a redirecting host. |
| Not found (404) | 1 | **Addressed — target confirmed as `/home`** from the URL-level GSC export (`not-found.csv/Table.csv`, 2026-12-21), not `/data`. `/home` was never live, has no internal link in `src/`, and is not in any sitemap; it is the conventional homepage alias, so it now `301`s to `/` (`LEGACY_REDIRECTS`, both `/home` and `/home/`, query string preserved; DECISIONS D11). The earlier `/data` → `/reports/free-tier-state-2026` redirect stays as dead-end cleanup for the removed Dataset page (`899d9c8`). Never-live URLs such as `/dataset` still return a real 404. |
| Crawled – currently not indexed | 82 | **Addressed by enrichment, monitoring open.** URL-level export (2026-12-21) classifies them as 57 `verified` offers + 11 of 20 `/alternatives/*` + 8 of 10 `/compare*` + all 4 `/stacks/*` + `/badge` + `/submit`. The hub cause was thin SSR (≈2.6–4.2 KB main content vs ≈19.6 KB on an offer page): signed off as quality/crawl-budget selection, so the hub detail snapshots now render full offer facts (all free limits, rules, validity, eligibility, official source) and the client pages match. `/badge` and `/submit` stay indexable utility pages; the 57 offers are monitored only — if they persist unchanged after 2+ weeks, that is a separate enrichment decision. |

## Intentional non-actions

- **Bing recommends removing the NOINDEX from `/explore`.** Rejected. `/explore` is a
  filter/utility surface whose SSR renders only a 24-offer sample; `/` owns the head
  term and `/collections/no-credit-card` owns the constraint phrase (DECISIONS D2).
  Indexing it would create keyword cannibalisation and a thin duplicate of `/`. The
  Bing recommendation is generic SEO-best-practice advice, not a defect report.
- **Category pagination stays indexable.** 172 `page/2+` URLs are in `sitemaps/pages.xml`
  with unique titles (`… (Page 2 of 105)`), self-referencing canonicals, and correct
  `rel=prev/next`. They are the crawl path to deep offers; noindexing them would trade
  discoverability for a speculative duplicate-content gain.
- **Historical counts in dated logs** (`8,473` sitemap URLs, `2026-12-16` IndexNow batch)
  stay as written — they record what was true on that date.

## Verification performed

- robots.txt: `Allow: /` for `*` plus all search/AI crawlers; no `Disallow` lines.
- Canonicals: correct and self-referencing on sampled `/`, `/collections`, `/about`,
  `/collections/no-credit-card`, `/category/mcp`, `/offer/*`.
- `X-Robots-Tag`: absent on plain URLs; `noindex, follow` only on query-string
  variants, `/api/*`, and 404s (by design — do not test coverage with `?cb=` params).
- 404 handling: real HTTP 404 with `noindex` meta.
- Sitemap: single-origin, 8,525 URLs, zero `noindex` leaks (`check:seo-gates`).

## Actions taken this pass

1. `/data` → `301 /reports/free-tier-state-2026` (`LEGACY_REDIRECTS`, `_redirects` +
   Express parity + tests).
2. IndexNow re-submitted for the three URLs whose content changed since the
   2026-12-16 batch: `/`, `/for-providers`, `/status` (HTTP 200).
3. Hub detail SSR enriched (`renderOfferExpandedList` in `ssrSnapshot.ts`): full
   description (capped 600 chars), *all* free limits with `See official docs` /
   `Free access tier` fallbacks, pricing + card + account rules, validity,
   verification date, category/subcategory, eligibility, payment notes,
   restrictions, tags, and the verified official HTTPS link. Compare matrix gained
   Account / Validity / Last Verified rows; stack layers gained pricing model and
   all limits. All 34 hub detail routes now render ≥502 stripped words (was
   ≈300–437). Client hub pages were brought to parity in the same pass.
4. `/home` → `301 /` (`LEGACY_REDIRECTS`, named homepage-alias exception; both
   `/home` and `/home/`, query preserved, `/homeless` still 404; DECISIONS D11).

## Owner actions still required (cannot be automated)

1. Re-export the **URL-level** tables for the four GSC reasons after the next crawl
   cycle (the 2026-12-21 export already classified the 82 crawled-not-indexed URLs
   and confirmed the 404 was `/home`).
2. Re-export *Page indexing → Chart* to measure indexed growth after this deploy.
3. Request Indexing (GSC, quota-limited) for hubs only: `/`, top collections/categories.
   Bulk Request Indexing is not planned: hub URLs are submitted via IndexNow after
   enrichment instead.
4. Confirm the sitemap has no persistent error after the next crawl cycle.