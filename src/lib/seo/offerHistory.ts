import rawHistory from '../../../data/offer-history.json' with { type: 'json' };

export interface OfferHistoryChange {
  field: string;
  previousValue: string | number | boolean | null;
  nextValue: string | number | boolean | null;
}

export interface OfferHistoryEntry {
  slug: string;
  name: string;
  category: string;
  date: string;
  commit: string;
  changeType: 'added' | 'changed' | 'removed';
  officialSourceUrl: string | null;
  changes: OfferHistoryChange[];
}

export interface OfferHistoryFile {
  schemaVersion: string;
  generatedAt: string | null;
  source: 'git' | 'pre-exported' | 'none';
  commitCount: number;
  entries: OfferHistoryEntry[];
}

const HISTORY = rawHistory as OfferHistoryFile;

const BY_SLUG = new Map<string, OfferHistoryEntry[]>();
for (const entry of HISTORY.entries ?? []) {
  const list = BY_SLUG.get(entry.slug);
  if (list) list.push(entry);
  else BY_SLUG.set(entry.slug, [entry]);
}

export function getOfferHistoryMeta(): Omit<OfferHistoryFile, 'entries'> & { totalEntries: number } {
  return {
    schemaVersion: HISTORY.schemaVersion ?? '1.0.0',
    generatedAt: HISTORY.generatedAt ?? null,
    source: HISTORY.source ?? 'none',
    commitCount: HISTORY.commitCount ?? 0,
    totalEntries: HISTORY.entries?.length ?? 0,
  };
}

export function getAllOfferHistoryEntries(limit = 100): OfferHistoryEntry[] {
  return (HISTORY.entries ?? []).slice(0, limit);
}

export function getOfferHistoryForSlug(slug: string, limit = 10): OfferHistoryEntry[] {
  return (BY_SLUG.get(slug) ?? []).slice(0, limit);
}
