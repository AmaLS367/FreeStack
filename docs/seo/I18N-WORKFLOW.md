# FreeStack Internationalization (i18n) Workflow

This guide documents how FreeStack ships localized pages for its top 50 high-demand routes across 5 target locales (`es`, `pt-BR`, `hi`, `id`, `ja`) **without ever publishing unreviewed machine translations**.

## 1. Safety & Quality Rules

- **Strict approval gate**: `scripts/build-pages.ts` only compiles files under `content/i18n-drafts/<locale>/` whose JSON has `"reviewStatus": "approved"`, a non-empty `"reviewer"`, and a valid `"reviewedAt": "YYYY-MM-DD"`.
- **Zero unbuilt `hreflang` links**: English pages only emit `<link rel="alternate" hreflang="...">` + `x-default` when **at least one** localized translation for that route is `approved`.
- **No Home JS impact**: Localized pages are pre-rendered as static HTML at build time. The English Home JavaScript bundle stays under its 150 KB gzip cap (`~131.8 KB`).
- **Source of truth for limits**: Exact quotas, rate limits, pricing, and card rules always cite official English provider documentation. Never alter numbers or invent local claims when translating.
- **File-count ceiling**: Even once all `50 × 5 = 250` pages are approved, `dist-pages/` grows by only `251` files (`250` HTML pages + `sitemaps/i18n.xml`), staying well below the Cloudflare Pages `20,000`-file cap.

## 2. Target Locales & URL Structure

| Locale (BCP-47) | URL Prefix | Draft Folder | Primary Region |
| :--- | :--- | :--- | :--- |
| `es` | `/es/...` | `content/i18n-drafts/es/` | LATAM & Spain |
| `pt-BR` | `/pt-br/...` | `content/i18n-drafts/pt-BR/` | Brazil |
| `hi` | `/hi/...` | `content/i18n-drafts/hi/` | India |
| `id` | `/id/...` | `content/i18n-drafts/id/` | Indonesia |
| `ja` | `/ja/...` | `content/i18n-drafts/ja/` | Japan |

The canonical route list is defined in [`data/i18n/top-50-manifest.json`](../../data/i18n/top-50-manifest.json).

## 3. Step-by-Step Translation & Approval Flow

1. **Refresh draft skeletons** (never overwrites existing files unless `--overwrite` is passed):
   ```bash
   npx tsx scripts/generate-i18n-drafts.ts
   ```
2. **Translate the draft JSON** inside `content/i18n-drafts/<locale>/<file>.json`:
   - Translate `title` (keep `<= 65` chars), `description` (`50–165` chars), `h1`, `summary`, `keyPoints`, and `uiStrings.reviewedByLabel`.
   - Do **not** translate URLs, API endpoint paths, provider brand names, or numeric quotas.
   - Keep `sourceEnglish` untouched so reviewers can compare side-by-side.
3. **Human native-speaker review checklist**:
   - Terminology matches how developers in the target market search (e.g., *API gratuita de LLM*, *sem cartão de crédito*, *बिना क्रेडिट कार्ड*, *tanpa kartu kredit*, *クレジットカード不要*).
   - Every quota, rate limit, and `card_required` claim matches `sourceEnglish`.
   - No awkward literal machine phrasing or truncated brand names.
   - `title <= 65` characters; `description` is `50–165` characters.
4. **Promote to approved**:
   ```json
   {
     "reviewStatus": "approved",
     "reviewer": "Your Name (GitHub handle)",
     "reviewedAt": "2026-12-25"
   }
   ```
5. **Rebuild and validate every SEO gate**:
   ```bash
   SITE_URL=https://thefreestack.com npm run build:pages
   npm run check:seo-gates
   npm run verify && npm run check:internal-links
   ```
   Confirm that:
   - The newly approved page appears at `dist-pages/<prefix><route>.html` with `<html lang="...">`, self-canonical, and reciprocal `hreflang` + `x-default`.
   - The corresponding English HTML page now includes the reciprocal `hreflang` cluster.
   - `dist-pages/sitemaps/i18n.xml` lists the new URL and `dist-pages/sitemap.xml` links to `sitemaps/i18n.xml`.
   - No `reviewStatus: "draft"` file appears anywhere in `dist-pages/`.

## 4. Reverting or Updating a Translation

- If an English offer's limits change materially, set the affected locale file back to `"reviewStatus": "draft"` until a reviewer updates the numbers and re-approves it.
- On the next `npm run build:pages`, the stale translation is automatically removed from `dist-pages/`, `sitemaps/i18n.xml`, and `hreflang` clusters.
