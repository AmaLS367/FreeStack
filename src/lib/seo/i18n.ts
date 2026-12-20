import fs from 'node:fs';
import path from 'node:path';
import {
  escapeHtmlAttr,
  escapeHtmlText,
  safeJsonLdSerialize,
} from '../server/securityUtils.ts';

export type LocaleCode = 'es' | 'pt-BR' | 'hi' | 'id' | 'ja';

export const SUPPORTED_LOCALES: readonly LocaleCode[] = ['es', 'pt-BR', 'hi', 'id', 'ja'];

export const LOCALE_META: Record<
  LocaleCode,
  {
    code: LocaleCode;
    urlPrefix: string;
    label: string;
    dir: 'ltr';
    officialSourceNote: string;
    viewEnglishLabel: string;
    availableLanguagesLabel: string;
    homeLinkLabel: string;
    limitationsLabel: string;
  }
> = {
  es: {
    code: 'es',
    urlPrefix: '/es',
    label: 'Español',
    dir: 'ltr',
    officialSourceNote:
      'Nota: Los límites exactos, cuotas y requisitos de tarjeta citan la documentación oficial en inglés de cada proveedor.',
    viewEnglishLabel: 'Ver versión original en inglés',
    availableLanguagesLabel: 'Idiomas disponibles',
    homeLinkLabel: 'Inicio de FreeStack',
    limitationsLabel: 'Puntos clave del nivel gratuito',
  },
  'pt-BR': {
    code: 'pt-BR',
    urlPrefix: '/pt-br',
    label: 'Português (Brasil)',
    dir: 'ltr',
    officialSourceNote:
      'Nota: Os limites exatos, cotas e regras de cartão citam a documentação oficial em inglês de cada provedor.',
    viewEnglishLabel: 'Ver versão original em inglês',
    availableLanguagesLabel: 'Idiomas disponíveis',
    homeLinkLabel: 'Início do FreeStack',
  limitationsLabel: 'Destaques do plano gratuito',
  },
  hi: {
    code: 'hi',
    urlPrefix: '/hi',
    label: 'हिन्दी',
    dir: 'ltr',
    officialSourceNote:
      'नोट: सटीक सीमाएँ, कोटा और कार्ड नियम प्रत्येक प्रदाता के आधिकारिक अंग्रेज़ी दस्तावेज़ों का संदर्भ देते हैं।',
    viewEnglishLabel: 'मूल अंग्रेज़ी संस्करण देखें',
    availableLanguagesLabel: 'उपलब्ध भाषाएँ',
    homeLinkLabel: 'FreeStack होम',
    limitationsLabel: 'मुफ़्त टियर की मुख्य बातें',
  },
  id: {
    code: 'id',
    urlPrefix: '/id',
    label: 'Bahasa Indonesia',
    dir: 'ltr',
    officialSourceNote:
      'Catatan: Batas kuota, tarif, dan aturan kartu mengutip dokumentasi resmi berbahasa Inggris dari masing-masing penyedia.',
    viewEnglishLabel: 'Lihat versi asli bahasa Inggris',
    availableLanguagesLabel: 'Bahasa tersedia',
    homeLinkLabel: 'Beranda FreeStack',
    limitationsLabel: 'Ringkasan paket gratis',
  },
  ja: {
    code: 'ja',
    urlPrefix: '/ja',
    label: '日本語',
    dir: 'ltr',
    officialSourceNote:
      '注記: 正確な利用上限・クォータ・クレジットカード条件は、各プロバイダーの公式英語ドキュメントに基づきます。',
    viewEnglishLabel: '英語のオリジナルページを見る',
    availableLanguagesLabel: '利用可能な言語',
    homeLinkLabel: 'FreeStack ホーム',
    limitationsLabel: '無料枠の主なポイント',
  },
};

const PREFIX_TO_LOCALE = new Map<string, LocaleCode>(
  SUPPORTED_LOCALES.map((code) => [LOCALE_META[code].urlPrefix.slice(1), code])
);

export type I18nReviewStatus = 'draft' | 'approved';

export interface LocalizedUiStrings {
  backToEnglish: string;
  keyLimitsHeading: string;
  sourceNote: string;
  reviewedByLabel: string;
}

export interface LocalizedPageEntry {
  schemaVersion: '1.0.0';
  locale: LocaleCode;
  route: string;
  reviewStatus: I18nReviewStatus;
  title: string;
  description: string;
  h1: string;
  summary: string;
  keyPoints: string[];
  uiStrings: LocalizedUiStrings;
  sourceEnglish: {
    title: string;
    description: string;
    url: string;
  };
  reviewer: string | null;
  reviewedAt: string | null;
}

export interface HreflangAlternate {
  hreflang: string;
  href: string;
}

export function normalizeRoutePath(route: string): string {
  const trimmed = route.trim();
  if (!trimmed || trimmed === '/') return '/';
  const withSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withSlash.replace(/\/+$/, '') || '/';
}

export function getLocaleUrlPath(locale: LocaleCode, route: string): string {
  const prefix = LOCALE_META[locale].urlPrefix;
  const cleanRoute = normalizeRoutePath(route);
  return cleanRoute === '/' ? prefix : `${prefix}${cleanRoute}`;
}

export function parseLocalizedPath(pathname: string): { locale: LocaleCode; baseRoute: string } | null {
  const clean = normalizeRoutePath(pathname);
  const match = /^\/([a-z-]+)(\/.*)?$/.exec(clean);
  if (!match) return null;
  const locale = PREFIX_TO_LOCALE.get(match[1]);
  if (!locale) return null;
  const rest = match[2] ? normalizeRoutePath(match[2]) : '/';
  return { locale, baseRoute: rest };
}

export function isLocaleCode(value: unknown): value is LocaleCode {
  return typeof value === 'string' && SUPPORTED_LOCALES.includes(value as LocaleCode);
}

/**
 * Validates that an entry has passed explicit human approval before it may
 * ever be rendered into `dist-pages/`, listed in `sitemaps/i18n.xml`, or
 * advertised in `hreflang` clusters.
 */
export function isApprovedLocalizedEntry(entry: unknown): entry is LocalizedPageEntry {
  if (!entry || typeof entry !== 'object') return false;
  const e = entry as Partial<LocalizedPageEntry>;
  if (e.reviewStatus !== 'approved') return false;
  if (!isLocaleCode(e.locale)) return false;
  if (typeof e.route !== 'string' || !e.route.startsWith('/')) return false;
  if (typeof e.title !== 'string' || !e.title.trim()) return false;
  if (typeof e.description !== 'string' || !e.description.trim()) return false;
  if (typeof e.h1 !== 'string' || !e.h1.trim()) return false;
  if (typeof e.summary !== 'string' || !e.summary.trim()) return false;
  if (typeof e.reviewer !== 'string' || !e.reviewer.trim()) return false;
  if (typeof e.reviewedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.reviewedAt)) return false;
  return true;
}

export function routeToDraftFilename(route: string): string {
  const clean = normalizeRoutePath(route);
  if (clean === '/') return 'home.json';
  return `${clean.slice(1).replace(/\//g, '__')}.json`;
}

export interface LoadLocalizedEntriesOptions {
  /** Override directory (defaults to `<rootDir>/content/i18n-drafts`). */
  draftsDir?: string;
  /** Explicit in-memory fixture entries (used by automated tests). */
  fixtureEntries?: readonly LocalizedPageEntry[];
  /** Default false: ONLY `reviewStatus === "approved"` entries are returned. */
  includeDrafts?: boolean;
}

export function loadLocalizedEntries(
  rootDir: string,
  options?: LoadLocalizedEntriesOptions
): LocalizedPageEntry[] {
  const includeDrafts = options?.includeDrafts === true;
  if (options?.fixtureEntries) {
    return options.fixtureEntries.filter((entry) =>
      includeDrafts ? isLocaleCode(entry.locale) : isApprovedLocalizedEntry(entry)
    );
  }

  const draftsRoot = options?.draftsDir ?? path.join(rootDir, 'content', 'i18n-drafts');
  if (!fs.existsSync(draftsRoot)) return [];

  const results: LocalizedPageEntry[] = [];
  for (const locale of SUPPORTED_LOCALES) {
    const localeDir = path.join(draftsRoot, locale);
    if (!fs.existsSync(localeDir)) continue;
    for (const file of fs.readdirSync(localeDir)) {
      if (!file.endsWith('.json')) continue;
      const fullPath = path.join(localeDir, file);
      try {
        const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf-8')) as LocalizedPageEntry;
        if (includeDrafts) {
          if (isLocaleCode(parsed.locale) && typeof parsed.route === 'string') {
            results.push(parsed);
          }
        } else if (isApprovedLocalizedEntry(parsed)) {
          results.push(parsed);
        }
      } catch {
        // Ignore malformed files; strict CI validation checks JSON syntax separately.
      }
    }
  }

  return results.sort((a, b) =>
    a.route === b.route ? a.locale.localeCompare(b.locale) : a.route.localeCompare(b.route)
  );
}

export function groupApprovedLocalesByRoute(
  approvedEntries: readonly LocalizedPageEntry[]
): Map<string, LocaleCode[]> {
  const map = new Map<string, Set<LocaleCode>>();
  for (const entry of approvedEntries) {
    if (!isApprovedLocalizedEntry(entry)) continue;
    const cleanRoute = normalizeRoutePath(entry.route);
    let set = map.get(cleanRoute);
    if (!set) {
      set = new Set<LocaleCode>();
      map.set(cleanRoute, set);
    }
    set.add(entry.locale);
  }
  const out = new Map<string, LocaleCode[]>();
  for (const [route, set] of map.entries()) {
    out.set(
      route,
      SUPPORTED_LOCALES.filter((loc) => set.has(loc))
    );
  }
  return out;
}

/**
 * Returns reciprocal hreflang alternates (en + every approved translation + x-default).
 * Returns an empty array when a route has NO approved translations so English-only
 * pages never advertise unbuilt or non-reciprocal locale URLs.
 */
export function buildHreflangAlternates(
  route: string,
  approvedLocalesByRoute: ReadonlyMap<string, readonly LocaleCode[]>,
  siteUrl: string
): HreflangAlternate[] {
  const cleanSiteUrl = siteUrl.replace(/\/+$/, '');
  const cleanRoute = normalizeRoutePath(route);
  const locales = approvedLocalesByRoute.get(cleanRoute);
  if (!locales || locales.length === 0) return [];

  const enHref = cleanRoute === '/' ? `${cleanSiteUrl}/` : `${cleanSiteUrl}${cleanRoute}`;
  const alternates: HreflangAlternate[] = [{ hreflang: 'en', href: enHref }];
  for (const locale of locales) {
    alternates.push({
      hreflang: locale,
      href: `${cleanSiteUrl}${getLocaleUrlPath(locale, cleanRoute)}`,
    });
  }
  alternates.push({ hreflang: 'x-default', href: enHref });
  return alternates;
}

export function renderHreflangTags(alternates: readonly HreflangAlternate[]): string {
  return alternates
    .map(
      (alt) =>
        `<link rel="alternate" hreflang="${escapeHtmlAttr(alt.hreflang)}" href="${escapeHtmlAttr(alt.href)}" />`
    )
    .join('\n    ');
}

export function injectHreflangIntoHtml(
  html: string,
  alternates: readonly HreflangAlternate[]
): string {
  if (alternates.length === 0) return html;
  const block = renderHreflangTags(alternates);
  return html.replace('</head>', () => `    ${block}\n  </head>`);
}

export function renderLocalizedPageHtml(
  baseTemplateHtml: string,
  entry: LocalizedPageEntry,
  approvedLocalesForRoute: readonly LocaleCode[],
  siteUrl: string
): string {
  const cleanSiteUrl = siteUrl.replace(/\/+$/, '');
  const cleanRoute = normalizeRoutePath(entry.route);
  const localeMeta = LOCALE_META[entry.locale];
  const localizedPath = getLocaleUrlPath(entry.locale, cleanRoute);
  const canonicalUrl = `${cleanSiteUrl}${localizedPath}`;
  const enCanonicalUrl = cleanRoute === '/' ? `${cleanSiteUrl}/` : `${cleanSiteUrl}${cleanRoute}`;
  const safeTitle = escapeHtmlText(entry.title);
  const safeTitleAttr = escapeHtmlAttr(entry.title);
  const safeDescAttr = escapeHtmlAttr(entry.description);
  const safeCanonicalAttr = escapeHtmlAttr(canonicalUrl);
  const safeOgImageAttr = escapeHtmlAttr(`${cleanSiteUrl}/og-image.png`);

  const alternates = buildHreflangAlternates(
    cleanRoute,
    new Map([[cleanRoute, approvedLocalesForRoute]]),
    cleanSiteUrl
  );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        name: entry.title,
        description: entry.description,
        url: canonicalUrl,
        inLanguage: entry.locale,
        translationOfWork: {
          '@type': 'WebPage',
          url: enCanonicalUrl,
          inLanguage: 'en',
        },
        ...(entry.reviewedAt ? { dateModified: entry.reviewedAt } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: localeMeta.homeLinkLabel, item: `${cleanSiteUrl}${localeMeta.urlPrefix}` },
          { '@type': 'ListItem', position: 2, name: entry.h1, item: canonicalUrl },
        ],
      },
    ],
  };

  let html = baseTemplateHtml
    .replace(/<html\b[^>]*>/i, () => `<html lang="${escapeHtmlAttr(entry.locale)}" dir="${localeMeta.dir}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="description" content="${safeDescAttr}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta property="og:title" content="${safeTitleAttr}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta property="og:description" content="${safeDescAttr}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="twitter:title" content="${safeTitleAttr}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="twitter:description" content="${safeDescAttr}" />`
    );

  // Strip English SPA module scripts on pre-rendered static localized pages so
  // clicking/loading a localized HTML page never overwrites the translated copy
  // with the English client bundle until full client i18n hydration is shipped.
  html = html.replace(/<script\b[^>]*type="module"[^>]*><\/script>\s*/gi, '');

  const headTags = [
    `<link rel="canonical" href="${safeCanonicalAttr}" />`,
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />',
    `<meta property="og:url" content="${safeCanonicalAttr}" />`,
    `<meta property="og:image" content="${safeOgImageAttr}" />`,
    `<meta property="og:locale" content="${escapeHtmlAttr(entry.locale.replace('-', '_'))}" />`,
    ...alternates.map(
      (alt) =>
        `<link rel="alternate" hreflang="${escapeHtmlAttr(alt.hreflang)}" href="${escapeHtmlAttr(alt.href)}" />`
    ),
    `<script type="application/ld+json">${safeJsonLdSerialize(jsonLd)}</script>`,
  ];
  html = html.replace('</head>', () => `    ${headTags.join('\n    ')}\n  </head>`);

  const languageNavLinks = [
    `<a href="${escapeHtmlAttr(cleanRoute)}">English</a>`,
    ...approvedLocalesForRoute.map((loc) => {
      const href = getLocaleUrlPath(loc, cleanRoute);
      const label = escapeHtmlText(LOCALE_META[loc].label);
      return loc === entry.locale
        ? `<strong aria-current="page">${label}</strong>`
        : `<a href="${escapeHtmlAttr(href)}" hreflang="${escapeHtmlAttr(loc)}">${label}</a>`;
    }),
  ].join(' · ');

  const keyPointsHtml =
    entry.keyPoints.length > 0
      ? `<section><h2>${escapeHtmlText(entry.uiStrings.keyLimitsHeading || localeMeta.limitationsLabel)}</h2><ul>${entry.keyPoints
          .map((pt) => `<li>${escapeHtmlText(pt)}</li>`)
          .join('')}</ul></section>`
      : '';

  const reviewedMeta =
    entry.reviewer && entry.reviewedAt
      ? `<p><small>${escapeHtmlText(entry.uiStrings.reviewedByLabel)}: ${escapeHtmlText(entry.reviewer)} (${escapeHtmlText(entry.reviewedAt)})</small></p>`
      : '';

  const bodyHtml = [
    '<div id="root">',
    '  <main style="max-width:760px;margin:0 auto;padding:2rem 1.25rem;font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#111827">',
    `    <nav aria-label="${escapeHtmlAttr(localeMeta.availableLanguagesLabel)}" style="margin-bottom:1.5rem;font-size:0.9rem">${languageNavLinks}</nav>`,
    `    <h1>${escapeHtmlText(entry.h1)}</h1>`,
    `    <p>${escapeHtmlText(entry.summary)}</p>`,
    `    ${keyPointsHtml}`,
    `    <p>${escapeHtmlText(entry.uiStrings.sourceNote || localeMeta.officialSourceNote)}</p>`,
    `    ${reviewedMeta}`,
    `    <p><a href="${escapeHtmlAttr(cleanRoute)}">${escapeHtmlText(entry.uiStrings.backToEnglish || localeMeta.viewEnglishLabel)}</a> · <a href="/">${escapeHtmlText(localeMeta.homeLinkLabel)}</a></p>`,
    '  </main>',
    '</div>',
  ].join('\n');

  return html.replace('<div id="root"></div>', () => bodyHtml);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildI18nSitemapXml(
  approvedEntries: readonly LocalizedPageEntry[],
  siteUrl: string
): string {
  const cleanSiteUrl = siteUrl.replace(/\/+$/, '');
  const valid = approvedEntries.filter(isApprovedLocalizedEntry);
  const grouped = groupApprovedLocalesByRoute(valid);

  const urlNodes = valid.map((entry) => {
    const loc = `${cleanSiteUrl}${getLocaleUrlPath(entry.locale, entry.route)}`;
    const alternates = buildHreflangAlternates(entry.route, grouped, cleanSiteUrl);
    const xhtmlLinks = alternates
      .map(
        (alt) =>
          `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`
      )
      .join('\n');
    const lastmod = entry.reviewedAt ? `\n    <lastmod>${escapeXml(entry.reviewedAt)}</lastmod>` : '';
    return `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmod}\n${xhtmlLinks}\n  </url>`;
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urlNodes,
    '</urlset>',
    '',
  ].join('\n');
}
