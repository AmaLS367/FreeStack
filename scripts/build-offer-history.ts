import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

/**
 * Repo-aware offer change history extractor.
 *
 * Works cleanly in BOTH environments:
 *  - Real git clone (`.git` present): walks `git log` over `data/offers/**\/*.json`,
 *    diffs individual offer objects by `identity.slug` across commits (even inside
 *    bulk catalog arrays like `awesome-mcp-servers-catalog.json` or
 *    `public-apis-catalog.json`), and emits `data/offer-history.json`.
 *  - Shallow / no-`.git` export (`GIT=NO`): loads pre-exported
 *    `data/offer-history.json` if it already exists, or emits a truthful empty
 *    fallback (`source: 'none'`). NEVER uses file mtimes or fabricates dates.
 *
 * Local / CI one-line command:
 *   npx tsx scripts/build-offer-history.ts --out data/offer-history.json
 */

export interface OfferHistoryChange {
  field: string;
  previousValue: string | number | boolean | null;
  nextValue: string | number | boolean | null;
}

export interface OfferHistoryEntry {
  slug: string;
  name: string;
  category: string;
  date: string; // YYYY-MM-DD from git commit author/committer date
  commit: string; // short 8-char hash
  changeType: 'added' | 'changed' | 'removed';
  officialSourceUrl: string | null;
  changes: OfferHistoryChange[];
}

export interface OfferHistoryFile {
  schemaVersion: '1.0.0';
  generatedAt: string | null;
  source: 'git' | 'pre-exported' | 'none';
  commitCount: number;
  entries: OfferHistoryEntry[];
}

interface OfferSnapshot {
  slug: string;
  name: string;
  category: string;
  officialSourceUrl: string | null;
  pricing_model: string | null;
  card_required: string | null;
  account_required: string | null;
  phone_verification: string | null;
  id_kyc: string | null;
  waitlist: string | null;
  region_limits: string | null;
  commercial_use: string | null;
  end_date: string | null;
  verification_status: string | null;
  free_limits_summary: string | null;
}

const TRACKED_FIELDS: Array<keyof OfferSnapshot> = [
  'pricing_model',
  'card_required',
  'account_required',
  'phone_verification',
  'id_kyc',
  'waitlist',
  'region_limits',
  'commercial_use',
  'end_date',
  'verification_status',
  'free_limits_summary',
];

function summarizeLimits(limits: unknown): string | null {
  if (!Array.isArray(limits) || limits.length === 0) return null;
  return limits
    .slice(0, 6)
    .map((l) => {
      if (!l || typeof l !== 'object') return '';
      const rec = l as Record<string, unknown>;
      const name = String(rec.name ?? '').trim();
      const val = rec.value === null || rec.value === undefined ? 'unknown' : String(rec.value).trim();
      const period = rec.period ? `/${String(rec.period).trim()}` : '';
      return name ? `${name}: ${val}${period}` : val;
    })
    .filter(Boolean)
    .join('; ');
}

function toSnapshot(raw: unknown): OfferSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, any>;
  const slug = typeof o.identity?.slug === 'string' ? o.identity.slug.trim() : '';
  if (!slug) return null;
  const req = o.access?.requirements ?? {};
  const officialUrl =
    typeof o.links?.pricing === 'string' && o.links.pricing.startsWith('https://')
      ? o.links.pricing
      : typeof o.links?.official === 'string' && o.links.official.startsWith('https://')
        ? o.links.official
        : null;
  return {
    slug,
    name: typeof o.identity?.name === 'string' ? o.identity.name.trim() : slug,
    category: typeof o.classification?.category === 'string' ? o.classification.category : '',
    officialSourceUrl: officialUrl,
    pricing_model: typeof o.classification?.pricing_model === 'string' ? o.classification.pricing_model : null,
    card_required: typeof req.card_required === 'string' ? req.card_required : null,
    account_required: typeof req.account_required === 'string' ? req.account_required : null,
    phone_verification: typeof req.phone_verification === 'string' ? req.phone_verification : null,
    id_kyc: typeof req.id_kyc === 'string' ? req.id_kyc : null,
    waitlist: typeof req.waitlist === 'string' ? req.waitlist : null,
    region_limits:
      typeof o.eligibility?.region_limits === 'string' ? o.eligibility.region_limits : null,
    commercial_use:
      typeof o.access?.commercial_use === 'string' ? o.access.commercial_use : null,
    end_date: typeof o.access?.end_date === 'string' ? o.access.end_date : null,
    verification_status:
      typeof o.verification?.status === 'string' ? o.verification.status : null,
    free_limits_summary: summarizeLimits(o.access?.free_limits),
  };
}

function parseOfferJson(text: string): OfferSnapshot[] {
  try {
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    const out: OfferSnapshot[] = [];
    for (const item of arr) {
      const snap = toSnapshot(item);
      if (snap) out.push(snap);
    }
    return out;
  } catch {
    return [];
  }
}

function diffSnapshots(prev: OfferSnapshot, next: OfferSnapshot): OfferHistoryChange[] {
  const changes: OfferHistoryChange[] = [];
  for (const field of TRACKED_FIELDS) {
    if (prev[field] !== next[field]) {
      changes.push({
        field,
        previousValue: prev[field],
        nextValue: next[field],
      });
    }
  }
  return changes;
}

function buildFromGit(repoRoot: string, maxCommits = 200): OfferHistoryFile {
  // List commits touching data/offers/*.json, oldest first so we diff forward cleanly
  const logOut = execFileSync(
    'git',
    ['log', '--reverse', `-n`, String(maxCommits), '--pretty=format:%H %cs', '--', 'data/offers'],
    { cwd: repoRoot, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
  ).trim();

  const commits = logOut
    ? logOut
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [hash, date] = line.split(' ');
          return { hash, date };
        })
    : [];

  const known = new Map<string, OfferSnapshot>();
  const fileState = new Map<string, Map<string, OfferSnapshot>>();
  const entries: OfferHistoryEntry[] = [];

  for (let idx = 0; idx < commits.length; idx += 1) {
    const { hash, date } = commits[idx];
    const shortHash = hash.slice(0, 8);
    const changedOut = execFileSync(
      'git',
      ['diff-tree', '--no-commit-id', '--name-status', '-r', hash, '--', 'data/offers'],
      { cwd: repoRoot, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }
    ).trim();
    if (!changedOut) continue;

    for (const line of changedOut.split('\n')) {
      const parts = line.split('\t');
      if (parts.length < 2) continue;
      const status = parts[0];
      const filePath = parts[parts.length - 1];
      if (!filePath.endsWith('.json')) continue;

      const prevFileMap = fileState.get(filePath) ?? new Map<string, OfferSnapshot>();
      const nextFileMap = new Map<string, OfferSnapshot>();

      if (status !== 'D') {
        try {
          const content = execFileSync('git', ['show', `${hash}:${filePath}`], {
            cwd: repoRoot,
            encoding: 'utf8',
            maxBuffer: 64 * 1024 * 1024,
          });
          for (const snap of parseOfferJson(content)) {
            nextFileMap.set(snap.slug, snap);
          }
        } catch {
          continue;
        }
      }

      // Skip emitting mass "added" entries for the initial baseline commit (idx === 0)
      if (idx > 0) {
        for (const [slug, nextSnap] of nextFileMap) {
          const prevSnap = prevFileMap.get(slug) ?? known.get(slug);
          if (!prevSnap) {
            entries.push({
              slug,
              name: nextSnap.name,
              category: nextSnap.category,
              date,
              commit: shortHash,
              changeType: 'added',
              officialSourceUrl: nextSnap.officialSourceUrl,
              changes: [],
            });
          } else {
            const changes = diffSnapshots(prevSnap, nextSnap);
            if (changes.length > 0) {
              entries.push({
                slug,
                name: nextSnap.name,
                category: nextSnap.category,
                date,
                commit: shortHash,
                changeType: 'changed',
                officialSourceUrl: nextSnap.officialSourceUrl,
                changes,
              });
            }
          }
        }

        for (const [slug, prevSnap] of prevFileMap) {
          if (!nextFileMap.has(slug)) {
            entries.push({
              slug,
              name: prevSnap.name,
              category: prevSnap.category,
              date,
              commit: shortHash,
              changeType: 'removed',
              officialSourceUrl: prevSnap.officialSourceUrl,
              changes: [],
            });
          }
        }
      }

      for (const [slug, snap] of nextFileMap) {
        known.set(slug, snap);
      }
      fileState.set(filePath, nextFileMap);
    }
  }

  // Newest first, cap to keep bundle compact
  entries.sort((a, b) => (a.date === b.date ? b.commit.localeCompare(a.commit) : b.date.localeCompare(a.date)));

  return {
    schemaVersion: '1.0.0',
    generatedAt: new Date().toISOString().slice(0, 10),
    source: 'git',
    commitCount: commits.length,
    entries: entries.slice(0, 2000),
  };
}

export function extractOfferHistory(repoRoot = process.cwd(), outPath?: string): OfferHistoryFile {
  const gitDir = path.join(repoRoot, '.git');
  const resolvedOut = outPath ? path.resolve(repoRoot, outPath) : path.join(repoRoot, 'data', 'offer-history.json');

  if (fs.existsSync(gitDir)) {
    const result = buildFromGit(repoRoot);
    fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
    fs.writeFileSync(resolvedOut, JSON.stringify(result, null, 2) + '\n', 'utf8');
    return result;
  }

  if (fs.existsSync(resolvedOut)) {
    try {
      const existing = JSON.parse(fs.readFileSync(resolvedOut, 'utf8')) as OfferHistoryFile;
      if (existing && Array.isArray(existing.entries)) {
        return {
          ...existing,
          source: existing.entries.length > 0 ? existing.source : 'none',
        };
      }
    } catch {
      // fall through to clean empty output
    }
  }

  const fallback: OfferHistoryFile = {
    schemaVersion: '1.0.0',
    generatedAt: null,
    source: 'none',
    commitCount: 0,
    entries: [],
  };
  fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
  fs.writeFileSync(resolvedOut, JSON.stringify(fallback, null, 2) + '\n', 'utf8');
  return fallback;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const outIdx = process.argv.indexOf('--out');
  const outArg = outIdx !== -1 ? process.argv[outIdx + 1] : undefined;
  const result = extractOfferHistory(process.cwd(), outArg);
  console.log(
    `[build-offer-history] source=${result.source} commits=${result.commitCount} entries=${result.entries.length}`
  );
  if (result.source === 'none') {
    console.log(
      '[build-offer-history] No .git directory found and no pre-exported entries present. Run locally in your git clone:\n  npx tsx scripts/build-offer-history.ts --out data/offer-history.json'
    );
  }
}
