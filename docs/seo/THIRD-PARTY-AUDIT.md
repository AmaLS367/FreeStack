# FreeStack — Third-Party SDK, Dependency & Privacy Audit

- **Audit Date:** 2026-12-14
- **Scope:** All client-side scripts, `package.json` runtime dependencies, fonts, logos, external requests, and hosting headers.

---

## 1. Client-Side Third-Party SDK Inventory

| Category | Third-Party SDKs Loaded in Browser | Cookies Set | Network Requests to 3P Domains |
| :--- | :--- | :-: | :-: |
| Analytics / Telemetry | **None (`0`)** | 0 | 0 |
| Ads / Retargeting Pixels | **None (`0`)** | 0 | 0 |
| Chat / Support Widgets | **None (`0`)** | 0 | 0 |
| Font CDNs (Google Fonts, Typekit) | **None (`0`)** — self-hosted `@fontsource-variable/*` in `/fonts/` | 0 | 0 |
| Image / Logo CDNs | **None (`0`)** — all `1,408` logos self-hosted in `/logos/*` (`<= 5 KB` each) | 0 | 0 |
| Auth / Session SDKs | **None (`0`)** — zero-login, localStorage bookmarks only | 0 | 0 |

**Result:** FreeStack makes **zero third-party browser network requests** and sets **zero cookies** on initial load or navigation. No cookie consent popup is required under GDPR, ePrivacy, CCPA/CPRA, or India DPDP Act 2023.

---

## 2. Production `package.json` Dependency Audit

| Package | Where Used | Purpose | SEO / Performance Risk |
| :--- | :--- | :--- | :--- |
| `react`, `react-dom` | Client bundle | UI rendering (`React 19`) | Low — first-load JS stays `~109 KB` gzip (`< 150 KB` budget) |
| `lucide-react` | Client bundle | Tree-shaken inline SVG icons | Low — individual icons imported, zero icon font download |
| `@fontsource-variable/plus-jakarta-sans`, `inter`, `jetbrains-mono` | Build-time static assets (`/fonts/*`) | Self-hosted WOFF2 variable fonts (`73.83 KB` total `< 100 KB` budget) | Positive — eliminates third-party DNS/TLS font blocking & CLS |
| `express`, `helmet`, `express-rate-limit`, `dotenv` | Optional self-hosted Node server only (`server.ts`) | Never bundled into client JS | None on browser Core Web Vitals |
| `zod` | Build/validation & server | Schema validation for `8,459` offers | Never shipped to browser critical path |

---

## 3. Cloudflare Analytics & CSP Compatibility Note

- **Cloudflare Traffic Analytics (Dashboard → Analytics & Logs → Traffic):** Runs 100% at the Cloudflare edge on HTTP requests. **Zero browser JavaScript**, **zero cookies**, **zero CSP changes**, **zero performance impact**. Recommended default.
- **Cloudflare Web Analytics (JS Beacon — optional):** If enabled later, injects `static.cloudflareinsights.com/beacon.min.js`. It is cookie-free, **but** requires updating `script-src` and `connect-src` in `src/lib/server/contentSecurityPolicy.ts` to allow `https://static.cloudflareinsights.com` and `https://cloudflareinsights.com` — otherwise FreeStack's strict `script-src 'self'` CSP will block the beacon.

---

## 4. Security Headers Enforced on Cloudflare Pages (`dist-pages/_headers`)

- `Content-Security-Policy`: strict hash-based CSP (`default-src 'self'`, `script-src 'self'`, zero `unsafe-inline` scripts, `frame-ancestors 'none'`)
- `Strict-Transport-Security`: `max-age=31536000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Resource-Policy: same-origin` (explicitly `cross-origin` on public discovery feeds `llms.txt`, `llms-full.txt`, `.well-known/ai-catalog.json`, `.well-known/ard.json`, `api/health`, `api/quality-report`)
- Immutable 1-year caching (`max-age=31536000, immutable`) on `/assets/*`, `/logos/*`, `/fonts/*`
