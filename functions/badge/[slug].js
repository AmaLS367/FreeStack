/**
 * Cloudflare Pages Function: dynamic per-offer status badge SVG endpoint.
 * Route: /badge/<slug>.svg  (also accepts /badge/<slug> without extension).
 *
 * Reads the compact build-time /_data/badge-index.json artifact once per
 * isolate instead of loading the 10.42 MB catalog-index.json. Zero static
 * per-offer SVG files are emitted, preserving the Cloudflare Pages 20,000-file
 * limit.
 */

const SLUG_RE = /^[a-z0-9-]{1,140}$/;
const YEAR_MONTH_RE = /^\d{4}-\d{2}$/;

const BADGE_HEADERS = {
  'Content-Type': 'image/svg+xml; charset=utf-8',
  'Cache-Control': 'public, max-age=3600, s-maxage=86400',
  'Access-Control-Allow-Origin': '*',
  'Cross-Origin-Resource-Policy': 'cross-origin',
  'X-Content-Type-Options': 'nosniff',
};

let cachedIndexPromise = null;

export function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function estimateTextWidth(text) {
  let width = 0;
  for (const ch of text) {
    if (ch === 'i' || ch === 'l' || ch === 'I' || ch === '.' || ch === ' ') width += 3.6;
    else if (ch === '·') width += 4.2;
    else if (ch === 'm' || ch === 'w' || ch === 'M' || ch === 'W') width += 8.4;
    else if (ch >= 'A' && ch <= 'Z') width += 7.0;
    else width += 6.1;
  }
  return Math.ceil(width);
}

/**
 * Renders a crisp pill-style SVG badge matching public/badges/*.svg aesthetics.
 * All dynamic strings are strictly XML-escaped before interpolation.
 */
export function renderBadgeSvg({ label = 'FreeStack', message, color = '#7cd88b' }) {
  const safeLabel = escapeXml(label);
  const safeMessage = escapeXml(message);
  const safeColor = /^#[0-9a-fA-F]{6}$/.test(color) ? color : '#7cd88b';

  const leftTextWidth = estimateTextWidth(label);
  const rightTextWidth = estimateTextWidth(message);
  const leftWidth = Math.max(76, leftTextWidth + 22);
  const rightWidth = Math.max(82, rightTextWidth + 22);
  const totalWidth = leftWidth + rightWidth + 4;
  const leftCenter = (leftWidth / 2).toFixed(1);
  const rightX = leftWidth;
  const rightCenter = (rightX + rightWidth / 2).toFixed(1);
  const aria = escapeXml(`${label}: ${message}`);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="24" role="img" aria-label="${aria}">`,
    `  <title>${aria}</title>`,
    `  <rect width="${totalWidth}" height="24" rx="12" fill="#101014"/>`,
    `  <rect x="${rightX}" y="2" width="${rightWidth + 2}" height="20" rx="10" fill="${safeColor}"/>`,
    `  <text x="${leftCenter}" y="16" fill="#f7f5f0" font-family="system-ui,-apple-system,Segoe UI,Helvetica,Arial,sans-serif" font-size="11" font-weight="800" text-anchor="middle">${safeLabel}</text>`,
    `  <text x="${rightCenter}" y="16" fill="#101014" font-family="system-ui,-apple-system,Segoe UI,Helvetica,Arial,sans-serif" font-size="11" font-weight="700" text-anchor="middle">${safeMessage}</text>`,
    `</svg>`,
    '',
  ].join('\n');
}

/**
 * Formats a compact tuple `[statusCode, cardCode, verifiedYM]` into a badge SVG.
 * Unknown entries produce a safe fallback SVG.
 */
export function renderOfferBadgeSvg(entry) {
  if (!Array.isArray(entry) || entry.length < 3) {
    return renderBadgeSvg({ message: 'Not Listed', color: '#e5e2db' });
  }
  const [statusCode, cardCode, rawYm] = entry;
  const ym = typeof rawYm === 'string' && YEAR_MONTH_RE.test(rawYm) ? rawYm : '';

  if (statusCode === 'r') {
    return renderBadgeSvg({
      message: ym ? `Needs Review · ${ym}` : 'Needs Review',
      color: '#e5e2db',
    });
  }
  if (statusCode === 'v') {
    const parts = [ym ? `Verified Free · ${ym}` : 'Verified Free'];
    let color = '#7cd88b';
    if (cardCode === 'n') {
      parts.push('No Card');
    } else if (cardCode === 'y') {
      parts.push('Card Req.');
      color = '#ffd644';
    }
    return renderBadgeSvg({
      message: parts.join(' · '),
      color,
    });
  }
  return renderBadgeSvg({
    message: ym ? `Listed · ${ym}` : 'Listed',
    color: '#e5e2db',
  });
}

async function loadBadgeIndex(context) {
  if (cachedIndexPromise) return cachedIndexPromise;
  cachedIndexPromise = (async () => {
    try {
      const assetUrl = new URL('/_data/badge-index.json', context.request.url);
      const res = await context.env.ASSETS.fetch(new Request(assetUrl.toString()));
      if (!res.ok) return null;
      const data = await res.json();
      if (data && typeof data === 'object' && data.entries && typeof data.entries === 'object') {
        return data.entries;
      }
      return null;
    } catch {
      cachedIndexPromise = null;
      return null;
    }
  })();
  return cachedIndexPromise;
}

export async function onRequestGet(context) {
  const rawParam = typeof context.params?.slug === 'string' ? context.params.slug : '';
  const slug = rawParam.toLowerCase().replace(/\.svg$/i, '');

  if (!SLUG_RE.test(slug)) {
    return new Response(renderBadgeSvg({ message: 'Invalid Slug', color: '#e5e2db' }), {
      status: 404,
      headers: {
        ...BADGE_HEADERS,
        'Cache-Control': 'public, max-age=300',
      },
    });
  }

  const entries = await loadBadgeIndex(context);
  if (!entries || !Object.prototype.hasOwnProperty.call(entries, slug)) {
    return new Response(renderBadgeSvg({ message: 'Not Listed', color: '#e5e2db' }), {
      status: 404,
      headers: {
        ...BADGE_HEADERS,
        'Cache-Control': 'public, max-age=300',
      },
    });
  }

  return new Response(renderOfferBadgeSvg(entries[slug]), {
    status: 200,
    headers: BADGE_HEADERS,
  });
}
