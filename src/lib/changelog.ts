import type { Offer } from '../types/resource.ts';
import { getAllOfferHistoryEntries } from './seo/offerHistory.ts';

/**
 * Changelog data derived from catalog verification dates.
 *
 * Dates here mean "last verified against official sources", never "changed":
 * the catalog has no per-field diff history, and the bulk of records share a
 * small set of import/verification dates. The modal (most frequent) date is
 * collapsed into a single summary line so the page/feed stay useful instead
 * of listing thousands of same-date rows.
 */

export interface ChangelogGroup {
  date: string;
  offers: Offer[];
}

export interface ChangelogData {
  groups: ChangelogGroup[];
  collapsed: { date: string; count: number } | null;
  latestDate: string | null;
  totalDatedVerified: number;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** A date at or above this many same-date listings counts as a bulk import. */
const BULK_COLLAPSE_MIN = 10;

export function offerChangelogDate(offer: Offer): string | undefined {
  const verifiedAt = offer.verification?.last_verified_at;
  if (typeof verifiedAt === 'string' && ISO_DATE_RE.test(verifiedAt)) return verifiedAt;
  const updatedAt = offer.metadata?.updated_at;
  return typeof updatedAt === 'string' && ISO_DATE_RE.test(updatedAt) ? updatedAt : undefined;
}

export function buildChangelogGroups(
  offers: readonly Offer[],
  options?: { perGroupLimit?: number; maxGroups?: number }
): ChangelogData {
  const perGroupLimit = options?.perGroupLimit ?? 24;
  const maxGroups = options?.maxGroups ?? 12;

  const byDate = new Map<string, Offer[]>();
  for (const offer of offers) {
    if (offer.verification?.status !== 'verified') continue;
    const date = offerChangelogDate(offer);
    if (!date) continue;
    const list = byDate.get(date);
    if (list) list.push(offer);
    else byDate.set(date, [offer]);
  }

  const totalDatedVerified = [...byDate.values()].reduce((sum, list) => sum + list.length, 0);
  const latestDate = [...byDate.keys()].sort().pop() ?? null;

  // Modal date = most frequent verification date (bulk import/re-verify);
  // ties break toward the latest date for determinism.
  let collapsed: ChangelogData['collapsed'] = null;
  let modalDate: string | null = null;
  for (const [date, list] of byDate) {
    if (
      !modalDate ||
      list.length > (byDate.get(modalDate)?.length ?? 0) ||
      (list.length === byDate.get(modalDate)?.length && date > modalDate)
    ) {
      modalDate = date;
    }
  }
  if (modalDate && (byDate.get(modalDate)?.length ?? 0) >= BULK_COLLAPSE_MIN) {
    collapsed = { date: modalDate, count: byDate.get(modalDate)!.length };
  }

  const groups: ChangelogGroup[] = [...byDate.entries()]
    .filter(([date]) => date !== collapsed?.date)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, maxGroups)
    .map(([date, list]) => ({
      date,
      offers: [...list]
        .sort((x, y) => x.identity.slug.localeCompare(y.identity.slug))
        .slice(0, perGroupLimit),
    }));

  return { groups, collapsed, latestDate, totalDatedVerified };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function rssDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toUTCString();
}

/**
 * RSS 2.0 feed of the most recent (non-bulk) verification groups.
 * One item per offer, newest dates first, capped at 50 items.
 */
export function buildChangelogRss(offers: readonly Offer[], siteUrl: string): string {
  const origin = siteUrl.replace(/\/+$/, '');
  const diffEntries = getAllOfferHistoryEntries(50);
  const { groups, latestDate } = buildChangelogGroups(offers, {
    perGroupLimit: 50,
    maxGroups: 12,
  });

  const diffItemXml = diffEntries.map((entry) => {
    const link = `${origin}/offer/${encodeURIComponent(entry.slug)}`;
    const guid = `${link}#${entry.commit}-${entry.date}`;
    const summary =
      entry.changes.length > 0
        ? entry.changes
            .map((c) => `${c.field}: ${String(c.previousValue ?? 'unknown')} -> ${String(c.nextValue ?? 'unknown')}`)
            .join('; ')
        : entry.changeType;
    return [
      '    <item>',
      `      <title>${escapeXml(`${entry.name} (${entry.changeType})`)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="false">${escapeXml(guid)}</guid>`,
      `      <pubDate>${rssDate(entry.date)}</pubDate>`,
      `      <description>${escapeXml(`${summary}${entry.officialSourceUrl ? ` — Source: ${entry.officialSourceUrl}` : ''}`)}</description>`,
      '    </item>',
    ].join('\n');
  });

  const fallbackItems =
    diffItemXml.length > 0
      ? []
      : groups
          .flatMap((group) => group.offers.map((offer) => ({ date: group.date, offer })))
          .slice(0, 50)
          .map(({ date, offer }) => {
            const link = `${origin}/offer/${encodeURIComponent(offer.identity.slug)}`;
            const category = offer.classification?.category ?? '';
            return [
              '    <item>',
              `      <title>${escapeXml(offer.identity.name)}</title>`,
              `      <link>${escapeXml(link)}</link>`,
              `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
              `      <pubDate>${rssDate(date)}</pubDate>`,
              `      <description>${escapeXml(`${offer.identity.provider} — ${category} listing last verified on ${date}.`)}</description>`,
              '    </item>',
            ].join('\n');
          });

  const itemXml = [...diffItemXml, ...fallbackItems].slice(0, 50).join('\n');

  const lastBuild = latestDate ? rssDate(latestDate) : new Date(0).toUTCString();
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>FreeStack Changelog</title>',
    `    <link>${escapeXml(`${origin}/changelog`)}</link>`,
    '    <description>Recently verified free tiers on FreeStack: new and rechecked developer tools, APIs, MCP servers and student benefits, each backed by official sources.</description>',
    '    <language>en</language>',
    `    <atom:link href="${escapeXml(`${origin}/changelog.xml`)}" rel="self" type="application/rss+xml" />`,
    `    <lastBuildDate>${lastBuild}</lastBuildDate>`,
    itemXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}
