# FreeStack — Bing Webmaster Submissions (17 December 2026)

- **Property:** `https://thefreestack.com/` — **verified** in Bing Webmaster Tools (`IsVerified: true`)
- **Credential:** Bing Webmaster Tools API key, stored **outside the repo** (see §1)
- **Automation:** `npm run submit:indexnow` (bulk), `npm run submit:bing` (priority slice)
- **Submission log:** `docs/seo/bing-url-submissions.txt`
- **IndexNow key file:** `https://thefreestack.com/3a935cd4f7ef47108870148a6a182b9d.txt` (`200`)

---

## 1. Credential handling

The Bing Webmaster API key is stored **only locally**, in two places, and is
**never** committed to this repository:

| Location | Read by | Notes |
| --- | --- | --- |
| `.env` in the repo root | `npm run submit:bing` (auto-loaded), `server.ts` | **Gitignored** (`.gitignore`: `.env`, `.env.*`, `!.env.example`) |
| `~/.config/opencode-seo/backlinks-api.json` | the agent SEO tooling | Outside the working tree; permissions restricted to the owning OS user |

`.env` is gitignored, so `git add .` / `git add -A` can never stage it. The
`~/.config` copy additionally sits outside the working tree, so it is unreachable
by `git add -f`, directory archives and directory-wide backups. Two independent
backstops protect the repo:

- **`.gitignore`** refuses to stage `.env` and every `.env.*` variant (while keeping `.env.example` tracked).
- **Gitleaks** runs in CI on every push to `main` and every PR, with `fetch-depth: 0` (full history). It failed none of the commits that introduced this tooling.

`scripts/submit-bing-urls.ts` reads the key from the `BING_WEBMASTER_API_KEY`
environment variable, loading `.env` first. It deliberately does **not** accept the
key as a CLI argument, which would expose it in shell history and the process list.
Real environment variables always win over `.env`, because dotenv does not override
values that are already set.

---

## 2. Two independent submission paths

Bing exposes two unrelated intake channels. FreeStack uses both, because they have
very different throughput.

| Path | Endpoint | Throughput | Covers | Google impact |
| --- | --- | --- | --- | --- |
| **IndexNow** | `https://api.indexnow.org/IndexNow` | 10,000 URLs per request | Bing, Yandex, Seznam.cz, Naver | None — Google does not implement IndexNow |
| **Bing SubmitUrl** | `ssl.bing.com/webmaster/api.svc/json/SubmitUrlBatch` | **97/day, 1,597/month** for this property | Bing only | None |

IndexNow carries bulk coverage of the whole catalog. The Bing SubmitUrl allowance is
far too small for the catalog, so it is spent on the highest-value URLs first.

---

## 3. Quota math

```
sitemap URLs                          8,473
Bing SubmitUrl allowance per day         97
→ 8,473 / 97 ≈ 87.4 days (~88 days) if the entire catalog were pushed via SubmitUrl
```

Because IndexNow already submitted all 8,473 URLs, the ~88-day ramp is a
**prioritisation nicety, not the only path to coverage**. Its job is to put the
site's strongest pages in Bing's own review queue first instead of relying solely
on crawler discovery.

Quota is read live from `GetUrlSubmissionQuota` at the start of every run and the
batch is clamped to whatever remains, because exceeding the allowance makes Bing
reject the whole batch.

---

## 4. Priority order

`scripts/submit-bing-urls.ts` reads candidates from the live sitemap, so only URLs
the site declares indexable are ever submitted — `needs_review` offers are excluded
from the sitemap and are therefore never submitted. Order is:

1. **Hub pages** — home, `/collections`, `/categories`, `/learning`, `/students`, `/about`, `/explore`, then `/collections/*`, then unpaginated `/category/*`.
2. **Offer pages** — sorted by the catalog's own popularity ranking
   (`src/lib/filters/popularityRankings.ts`, the same comparator the UI sorts by).
3. **Remaining sitemap URLs** — paginated listings and legal pages, last.

Every URL is validated immediately before submission (HTTP `200`, no `robots`
`noindex`, self-referencing canonical). A redirect or a de-indexed page can never
burn a quota slot; rejected URLs are reported and skipped.

---

## 5. Running it

```bash
# Bulk: every sitemap URL to Bing + Yandex + Seznam + Naver (one request)
npm run submit:indexnow

# Bing priority slice (spends up to the remaining daily allowance).
# Reads BING_WEBMASTER_API_KEY from .env automatically.
npm run submit:bing

# Inspect quota, progress, and the next URLs in line without submitting
npm run submit:bing -- --status

# Validate a preview slice without spending quota
npm run submit:bing -- --dry-run --limit 20
```

An explicitly exported `BING_WEBMASTER_API_KEY` always wins over `.env`, so CI or a
secrets manager can inject the key without editing the file.

Supported flags: `--limit <n>`, `--state <path>`, `--dry-run`, `--status`.
The script exits `0` when the quota is exhausted, so a daily cron job will not
raise a false alarm.

---

## 6. Progress

| Date (UTC) | Path | URLs | Result |
| --- | --- | --- | --- |
| 2026-12-16 19:31 | `SubmitFeed` | `/sitemap.xml` + `/sitemaps/pages.xml` | `200`, status `Pending` |
| 2026-12-16 19:32 | `SubmitUrlBatch` (hubs) | 30 | `200`, all accepted |
| 2026-12-16 19:40 | `SubmitUrlBatch` (top offers) | 67 | `200`, all accepted |
| 2026-12-16 19:40 | IndexNow | **8,473** | HTTP `200`, single batch |

Quota moved `97 → 0` daily and `1,597 → 1,500` monthly, confirming all 97 Bing
submissions were counted. Remaining backlog at close of the first day:
**8,376 URLs**.

The first day's 97 URLs were submitted manually (before this script existed) and are
recorded in `docs/seo/bing-url-submissions.txt` with a `2026-12-16T19:40:00Z`
timestamp so the automated ramp never re-spends those slots.

---

## 7. Bing Webmaster API quirks

Verified by direct calls while building this integration — worth knowing before
automating anything against this API.

- **`SubmitFeed` accepts POST with a JSON body only.** GET returns `405`; POST with
  `siteUrl`/`feedUrl` as query parameters returns `400` `ErrorCode: 8 InvalidParameter`.
  Body-only works: `POST /SubmitFeed?apikey=… {"siteUrl": "…", "feedUrl": "…"}` → `200 {"d":null}`.
- **Read endpoints degrade to empty, not to errors.** `GetRankAndTrafficStats`,
  `GetQueryStats`, `GetCrawlStats`, `GetCrawlIssues` and `GetUrlInfo` can return
  `200` with `d: []` under throttling. `GetUrlInfo` returned real crawl dates on the
  first call and `DateTime.MinValue` (`-62135596800000`) for the same URL afterwards.
  Treat empty results as *unknown*, never as *not indexed*.
- **This domain is still too new for Bing to report on.** Rank, query, crawl and
  issue reports are all empty. That is expected, not a defect.
- Quota and feed state are reliable and consistent: `GetUrlSubmissionQuota` and
  `GetFeeds` both matched our own accounting exactly.

---

## 8. Current state summary

- Bing property verified; sitemap index accepted (4 child sitemaps).
- IndexNow: all 8,473 sitemap URLs submitted once, `200`.
- Bing SubmitUrl: 97 of 8,376 remaining URLs submitted, in the priority order above.
- Daily cron recommended: `npm run submit:bing` once per day until the backlog clears.

---

## 9. Key-file audit, IndexNow hygiene & Crawler Hints (2026-12-20)

| File in `public/` | Status | Evidence |
| --- | --- | --- |
| `3a935cd4f7ef47108870148a6a182b9d.txt` | **Active** | Referenced by `scripts/submit-indexnow.ts`, this document, and `docs/seo/ANALYTICS-DASHBOARD.md`. |
| `d757bdb14c7c4f679f5ba20e269b2fb4.txt` | **Removed (2026-12-20)** | Unused duplicate with zero references in `src/`, `scripts/`, `docs/`, or `functions/`. Deleted in Phase 4 cleanup. |

- **Safe IndexNow defaults:** `scripts/submit-indexnow.ts` now defaults to **dry-run** and reads ONLY changed verified offer slugs from `data/offer-history.json` (or `--git-range <from..to>`), excluding `needs_review` and non-canonical URLs. Live submission requires explicit `--submit`, and full-sitemap bulk submission requires explicit `--all-sitemap --submit`.
- **Cloudflare Crawler Hints:** Already documented in `docs/seo/LAUNCH-CHECKLIST.md` (`Cloudflare Dashboard → Caching → Configuration → Crawler Hints → ON`) and `docs/seo/ANALYTICS-DASHBOARD.md` (manual zone toggle; not set via repo config). Enabling it notifies Bing/Yandex via IndexNow automatically on content updates.

