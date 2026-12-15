# FreeStack — Search Visibility & Technical SEO Audit Report

- **Project:** FreeStack (`https://thefreestack.com`)
- **Repository:** `https://github.com/aniketkolse/FreeStack`
- **Audit Date:** 2026-12-14
- **Scheduled Public Launch:** 2026-12-16 at 14:30 IST (`2026-12-16T09:00:00Z`)
- **Single Source of Truth:** [`data/site-facts.json`](../../data/site-facts.json)

---

## 1. Architecture & Rendering Discovery

| Layer | Implementation | SEO / Crawler Impact |
| :--- | :--- | :--- |
| **Framework** | React 19 + Vite 8 + TypeScript + Tailwind CSS v4 | Fast SPA hydration (`~109 KB` gzip first-load JS) |
| **Production Hosting** | Cloudflare Pages static edge (`dist-pages/`) | `8,669` pre-rendered static HTML files, zero cold starts, HTTPS + HSTS preload |
| **Server-Side / Static HTML** | `scripts/build-pages.ts` + `src/lib/server/htmlMeta.ts` + `src/lib/server/ssrSnapshot.ts` | Every indexable route emits full semantic HTML (`<h1>`, copy, internal links, JSON-LD, route bootstrap JSON) before JS executes |
| **Dynamic Server Mode** | `server.ts` + `src/lib/server/createApp.ts` (Express 5) | Exact route, metadata, `robots.txt`, `sitemap.xml`, `llms.txt` parity with Cloudflare Pages |
| **Data Store** | Git-versioned JSON (`data/offers/<category>/*.json`, `data/categories.json`) | `8,459` offers across `11` categories + `13` curated collections; `8,265` (`97.7%`) live HTTP-200 verified |

---

## 2. Complete Route Inventory & Indexability Matrix

| Route Pattern | Count | Status | Robots Policy | JSON-LD Schema |
| :--- | :---: | :---: | :--- | :--- |
| `/` | 1 | 200 | `index, follow` | `WebSite` + `Organization` + `FAQPage` |
| `/explore` | 1 | 200 | `index, follow` (`noindex` when query params present) | `CollectionPage` + `ItemList` + `BreadcrumbList` |
| `/collections` | 1 | 200 | `index, follow` | `CollectionPage` + `ItemList` + `BreadcrumbList` |
| `/collections/:slug` | 12 | 200 | `index, follow` | `CollectionPage` + `BreadcrumbList` + `FAQPage` |
| `/categories` | 1 | 200 | `index, follow` | `CollectionPage` + `ItemList` + `BreadcrumbList` |
| `/category/:slug` | 11 | 200 | `index, follow` (`noindex` with filters) | `CollectionPage` + `BreadcrumbList` + `FAQPage` |
| `/category/:slug/page/:n` | ~174 | 200 | `index, follow` (`rel="prev"` / `rel="next"`) | `CollectionPage` + `BreadcrumbList` |
| `/offer/:slug` | 8,459 | 200 | `index, follow` | `WebPage` + provider `Organization` + `BreadcrumbList` + `FAQPage` |
| `/learning` | 1 | 200 | `index, follow` | `CollectionPage` + `BreadcrumbList` |
| `/students` | 1 | 200 | `index, follow` | `CollectionPage` + `BreadcrumbList` |
| `/about` | 1 | 200 | `index, follow` | `AboutPage` (`Person` author, `dateModified`, `Organization`) |
| `/privacy`, `/privacy-requests`, `/terms` | 3 | 200 | `index, follow` | Clean canonical HTML |
| `/search`, `/saved`, `/design-system` | 3 | 200 | `noindex, follow` (+ `X-Robots-Tag` in `_headers`) | N/A (intentional non-indexable utility routes) |
| Unknown routes (`/404.html`) | ∞ | 404 | `noindex, follow` (+ `X-Robots-Tag` middleware) | Custom interactive 404 page (`ErrorFallbackPage`) |

---

## 3. 13-Point UX / SXO & Technical SEO Checklist Audit

| # | Requirement | Status | Implementation Evidence |
| :-: | :--- | :--- | :--- |
| 1 | **Custom 404 page** | **COMPLETED** | `src/components/layout/ErrorFallbackPage.tsx` (`404.html` emitted by `build-pages.ts`, `X-Robots-Tag: noindex, follow` via Cloudflare Pages middleware) |
| 2 | **Clear CTA above the fold** | **COMPLETED** | Hero H1 + descriptive subcopy + instant SearchBar + popular categories grid immediately visible above the fold on `/` |
| 3 | **Unique meta title for every page** | **COMPLETED** | Enforced by `resolveRouteMeta` + tested across all `8,459` offers, `11` categories, `13` collections (`30–60` chars, zero duplicates) |
| 4 | **Meta description for every page** | **COMPLETED** | Enforced by `resolveRouteMeta` (`60–160` chars, zero empty or boilerplate descriptions) |
| 5 | **Open Graph image for social sharing** | **COMPLETED** | `public/og-image.png` (`1200×630`, optimized from `168 KB` → **`82.4 KB`** `<= 100 KB`), wired to `og:image` + `twitter:image` |
| 6 | **Custom favicon & icon suite** | **COMPLETED** | True multi-size `favicon.ico` (`16/32/48`), `favicon.svg`, `favicon-32x32.png`, `favicon-48x48.png`, `apple-touch-icon.png` (`180×180`), `icon-192.png`, `icon-512.png`, `manifest.webmanifest` |
| 7 | **XML sitemap** | **COMPLETED** | `/sitemap.xml` dynamically & statically emitted covering static hubs, collections, categories, pagination, and all `8,459` offer URLs |
| 8 | **Properly configured `robots.txt`** | **COMPLETED** | `/robots.txt` allows all public routes, declares `Sitemap: https://thefreestack.com/sitemap.xml`, explicit allow blocks for `Googlebot`, `Bingbot`, `Applebot`, `OAI-SearchBot`, `PerplexityBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `GPTBot`, `ClaudeBot`, `Google-Extended`, etc. |
| 9 | **Responsive mobile breakpoints** | **COMPLETED** | Mobile-first Tailwind breakpoints (`360px` → `1360px`), swipe carousels on mobile, bottom filter drawer on category/explore pages |
| 10 | **Alt text for every meaningful image** | **COMPLETED** | Audited all `<img>` tags: `OfferLogo.tsx` uses `alt="${offer.identity.provider} logo"` with explicit `width={36} height={36}`; SSR logos use descriptive `alt`; decorative SVGs use `aria-hidden="true"` |
| 11 | **Loading states** | **COMPLETED** | `CardGridSkeleton`, offer detail skeleton (`data-testid="offer-detail-skeleton"`), inline transition states, zero blank white flashes |
| 12 | **Sticky mobile CTA (when appropriate)** | **COMPLETED** | Added safe-area-aware sticky mobile CTA bar (`Visit official site` + `Save`) on `OfferDetailPage.tsx` (`sm:hidden`) |
| 13 | **Form validation and error states** | **COMPLETED** | Search input validation, `ReportIssueModal` validation & inline error state, `OffersErrorState` with retry, `ErrorFallbackPage` for offline/404/load errors |

---

## 4. Gaps Found During Audit & Resolved in Code

1. **OG image exceeded 100 KB (`168 KB`)** → Compressed `public/og-image.png` (`1200×630`) to **`84,421` bytes (`82.4 KB`)** and locked a regression test (`<= 100 KB`).
2. **Incomplete favicon set & `.ico` MIME mismatch** → Replaced renamed PNG `.ico` with a true multi-resolution ICO (`16/32/48`), added `favicon-32x32.png`, `favicon-48x48.png`, `apple-touch-icon.png` (`180×180`), `icon-192.png`, `icon-512.png`, and `manifest.webmanifest`, and corrected `<link>` tags in `index.html`.
3. **JSON-LD vs Visible FAQ parity gap on `/` and `/offer/:slug`** → Added clean visible FAQ sections on `HomePage.tsx` and `OfferDetailPage.tsx` backed by shared `src/lib/seo/faqs.ts` so `FAQPage` JSON-LD mirrors visible DOM content 1:1.
4. **Missing JSON-LD on `/learning` and `/students`; `WebPage` instead of `AboutPage` on `/about`** → Added `CollectionPage` + `BreadcrumbList` to `/learning` and `/students`, upgraded `/about` to `AboutPage`, and upgraded `Organization` (`@id`, square `icon-512.png`, `founder`, `email`, linked via `WebSite.publisher`).
5. **Missing explicit `Googlebot`, `Bingbot`, `Applebot`, `Claude-SearchBot`, `Claude-User` entries in `robots.txt`** → Added while preserving existing `Content-Signal` and zero-`Disallow:` invariants.
6. **Stale dates & collection counts** → Updated `EDITORIAL_POLICY.lastReviewed` to `2026-12-14`, aligned `HomePage.tsx` curated stack counts (`8,431+`, `108`, `456`, `1,150+`, `1,098+`, `124+`), and created canonical `data/site-facts.json`.
7. **Subtle low-contrast metadata labels** → Hardened `text-ink/60` and `placeholder:text-ink/50` instances to `text-ink/80` / `placeholder:text-ink/70` to maintain WCAG 2.2 AA (`>= 4.5:1`).
8. **Missing sticky mobile CTA on Offer detail pages** → Added safe-area bottom CTA bar on mobile (`sm:hidden`) in `OfferDetailPage.tsx`.
