import type { Offer } from '../../types/resource.ts';

export type BadgeStatusCode = 'v' | 'r' | 'u';
export type BadgeCardCode = 'n' | 'y' | 'u';
/** Compact tuple: `[statusCode, cardCode, verifiedYYYYMM]` */
export type BadgeIndexEntry = readonly [BadgeStatusCode, BadgeCardCode, string];

export interface BadgeIndexFile {
  schemaVersion: string;
  generatedAt: string;
  total: number;
  entries: Record<string, BadgeIndexEntry>;
}

const SLUG_RE = /^[a-z0-9-]{1,140}$/;

function toYearMonth(value: string | null | undefined): string {
  if (!value || typeof value !== 'string') return '';
  const match = value.match(/^(\d{4}-\d{2})/);
  return match ? match[1] : '';
}

export function toBadgeEntry(offer: Offer): BadgeIndexEntry {
  const statusCode: BadgeStatusCode =
    offer.verification.status === 'verified'
      ? 'v'
      : offer.verification.status === 'needs_review'
        ? 'r'
        : 'u';
  const cardCode: BadgeCardCode =
    offer.access.requirements.card_required === 'not_required'
      ? 'n'
      : offer.access.requirements.card_required === 'required'
        ? 'y'
        : 'u';
  return [statusCode, cardCode, toYearMonth(offer.verification.last_verified_at)];
}

export function buildBadgeIndex(offers: readonly Offer[], generatedAt?: string): BadgeIndexFile {
  const entries: Record<string, BadgeIndexEntry> = {};
  const sorted = [...offers].sort((a, b) => a.identity.slug.localeCompare(b.identity.slug));
  let total = 0;
  for (const offer of sorted) {
    const slug = offer.identity.slug;
    if (!SLUG_RE.test(slug)) continue;
    entries[slug] = toBadgeEntry(offer);
    total += 1;
  }
  return {
    schemaVersion: '1.0.0',
    generatedAt: generatedAt ?? new Date().toISOString().slice(0, 10),
    total,
    entries,
  };
}

export function buildDynamicBadgeUrl(slug: string, origin = 'https://thefreestack.com'): string {
  return `${origin}/badge/${encodeURIComponent(slug)}.svg`;
}

export function buildDynamicBadgeSnippets(
  slug: string,
  name: string,
  origin = 'https://thefreestack.com'
): { badgeUrl: string; targetUrl: string; markdown: string; html: string } {
  const badgeUrl = buildDynamicBadgeUrl(slug, origin);
  const targetUrl = `${origin}/offer/${encodeURIComponent(slug)}`;
  const alt = `${name} — FreeStack status`;
  const escapedAlt = alt
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return {
    badgeUrl,
    targetUrl,
    markdown: `[![${alt}](${badgeUrl})](${targetUrl})`,
    html: `<a href="${targetUrl}" target="_blank" rel="noopener noreferrer"><img src="${badgeUrl}" alt="${escapedAlt}" /></a>`,
  };
}

function escapeBadgeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function estimateBadgeTextWidth(text: string): number {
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

export function renderBadgeSvgForEntry(entry: BadgeIndexEntry | null): string {
  let message = 'Not Listed';
  let color = '#e5e2db';
  if (entry) {
    const [statusCode, cardCode, rawYm] = entry;
    const ym = /^\d{4}-\d{2}$/.test(rawYm) ? rawYm : '';
    if (statusCode === 'r') {
      message = ym ? `Needs Review · ${ym}` : 'Needs Review';
      color = '#e5e2db';
    } else if (statusCode === 'v') {
      const parts = [ym ? `Verified Free · ${ym}` : 'Verified Free'];
      color = '#7cd88b';
      if (cardCode === 'n') parts.push('No Card');
      else if (cardCode === 'y') {
        parts.push('Card Req.');
        color = '#ffd644';
      }
      message = parts.join(' · ');
    } else {
      message = ym ? `Listed · ${ym}` : 'Listed';
    }
  }
  const label = 'FreeStack';
  const leftWidth = Math.max(76, estimateBadgeTextWidth(label) + 22);
  const rightWidth = Math.max(82, estimateBadgeTextWidth(message) + 22);
  const totalWidth = leftWidth + rightWidth + 4;
  const aria = escapeBadgeXml(`${label}: ${message}`);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="24" role="img" aria-label="${aria}">`,
    `  <title>${aria}</title>`,
    `  <rect width="${totalWidth}" height="24" rx="12" fill="#101014"/>`,
    `  <rect x="${leftWidth}" y="2" width="${rightWidth + 2}" height="20" rx="10" fill="${color}"/>`,
    `  <text x="${(leftWidth / 2).toFixed(1)}" y="16" fill="#f7f5f0" font-family="system-ui,-apple-system,Segoe UI,Helvetica,Arial,sans-serif" font-size="11" font-weight="800" text-anchor="middle">${escapeBadgeXml(label)}</text>`,
    `  <text x="${(leftWidth + rightWidth / 2).toFixed(1)}" y="16" fill="#101014" font-family="system-ui,-apple-system,Segoe UI,Helvetica,Arial,sans-serif" font-size="11" font-weight="700" text-anchor="middle">${escapeBadgeXml(message)}</text>`,
    `</svg>`,
    '',
  ].join('\n');
}
