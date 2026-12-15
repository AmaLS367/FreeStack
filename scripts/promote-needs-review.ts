/**
 * Apply the needs_review promotion audit (scripts/audit-needs-review.ts).
 *
 * Default is a DRY RUN: prints exactly what would change and touches nothing.
 * Pass --apply to rewrite the catalog JSON files.
 *
 * Promotion bar (approved): the provider's OWN official page must contain a
 * verbatim explicit free-access statement. Reachability alone never promotes.
 * Reviewed exclusions are recorded below with their reason; every other
 * audited offer stays needs_review and gets a dated audit-outcome note.
 *
 * Catalog count constants (src/lib/seo/catalogStats.ts, data/site-facts.json)
 * are updated separately — the parity test fails until they agree, which is
 * the intended guardrail after a promotion batch.
 *
 * Usage:
 *   npx tsx scripts/promote-needs-review.ts [--apply] [--report=path]
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const APPLY = process.argv.includes('--apply');
const reportArg = process.argv.find((a) => a.startsWith('--report='))?.slice('--report='.length);
const REPORT_PATH = reportArg
  ? path.resolve(ROOT_DIR, reportArg)
  : path.join(ROOT_DIR, 'docs', 'seo', 'needs-review-audit.json');

/**
 * Human-review exclusions: machine flagged a candidate sentence, but review
 * showed it does not assert that THIS provider's offer is free.
 */
const REVIEW_EXCLUSIONS: Record<string, string> = {
  'auregistre-open-data-api':
    'candidate quote on the official page describes a different service (recherche-entreprises), not this provider',
};

interface AuditResult {
  slug: string;
  name: string;
  category: string;
  outcome: 'promote' | 'no_statement' | 'fetch_failed';
  matchedUrl?: string;
  matchedSentence?: string;
}

interface AuditReport {
  checkedDate: string;
  results: AuditResult[];
}

// Shapes are intentionally loose: the patcher edits catalog JSON in place and
// preserves every untouched field/order via JSON round-trip (2-space indent,
// matching the on-disk catalog format).
type AnyOffer = Record<string, any>;

function tidyQuote(quote: string): string {
  // HTML-to-text extraction leaves spaces before punctuation ("Vibe ,");
  // normalize whitespace only — words and punctuation are otherwise verbatim.
  return quote.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}

function loadCatalogFiles(): Map<string, { offers: AnyOffer[]; trailingNewline: boolean }> {
  const files = new Map<string, { offers: AnyOffer[]; trailingNewline: boolean }>();
  const offersDir = path.join(ROOT_DIR, 'data', 'offers');
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.json')) {
        const raw = fs.readFileSync(full, 'utf-8');
        const parsed = JSON.parse(raw) as AnyOffer | AnyOffer[];
        files.set(full, {
          offers: Array.isArray(parsed) ? parsed : [parsed],
          trailingNewline: raw.endsWith('\n'),
        });
      }
    }
  };
  walk(offersDir);
  return files;
}

function main(): void {
  const report = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf-8')) as AuditReport;
  const checkedDate = report.checkedDate;
  const files = loadCatalogFiles();

  const bySlug = new Map<string, { file: string; offer: AnyOffer }>();
  for (const [file, { offers }] of files) {
    for (const offer of offers) {
      const slug = offer?.identity?.slug;
      if (typeof slug === 'string') bySlug.set(slug, { file, offer });
    }
  }

  const promoted: string[] = [];
  const excluded: string[] = [];
  const noted: string[] = [];
  const missing: string[] = [];
  const touchedFiles = new Set<string>();

  for (const result of report.results) {
    const located = bySlug.get(result.slug);
    if (!located) {
      missing.push(result.slug);
      continue;
    }
    const { file, offer } = located;
    const isExcluded = result.slug in REVIEW_EXCLUSIONS;

    if (result.outcome === 'promote' && !isExcluded && result.matchedUrl && result.matchedSentence) {
      promoted.push(result.slug);
      touchedFiles.add(file);
      const sourceId = `src-live-${result.slug}`;
      if (!offer.evidence.sources.some((s: AnyOffer) => s.id === sourceId)) {
        offer.evidence.sources.push({
          id: sourceId,
          url: result.matchedUrl,
          source_type: offer.links?.pricing === result.matchedUrl ? 'official_pricing' : 'official_docs',
          checked_at: checkedDate,
          title: `${offer.identity.name} — Live-verified official page`,
        });
      }
      if (!offer.evidence.claims.some((c: AnyOffer) => c.source_id === sourceId)) {
        offer.evidence.claims.push({
          source_id: sourceId,
          field_path: 'access.free_limits',
          quote: tidyQuote(result.matchedSentence),
          confidence: 'high',
          notes: `Provider official page explicitly states free access (verbatim quote). Fetched ${checkedDate} during the needs_review promotion audit (docs/seo/needs-review-audit.json); curated-list provenance retained as secondary evidence.`,
        });
      }
      offer.verification.status = 'verified';
      offer.verification.last_verified_at = checkedDate;
      offer.verification.notes = `Verified ${checkedDate} against the provider's official page (explicit free-access statement quoted in evidence).`;
      offer.metadata.updated_at = checkedDate;
      continue;
    }

    if (isExcluded) excluded.push(result.slug);
    noted.push(result.slug);
    touchedFiles.add(file);
    const baseNotes = typeof offer.verification.notes === 'string' ? offer.verification.notes.trim() : '';
    if (baseNotes.includes('needs_review promotion audit')) continue;
    const outcomeNote =
      result.outcome === 'promote' && isExcluded
        ? `Audit ${checkedDate}: ${REVIEW_EXCLUSIONS[result.slug]} — remains needs_review.`
        : result.outcome === 'no_statement'
          ? `Audit ${checkedDate}: provider official page(s) fetched; no explicit free-access statement found — remains needs_review.`
          : `Audit ${checkedDate}: provider official page(s) unreachable or blocked to the audit fetcher (see docs/seo/needs-review-audit.json) — remains needs_review.`;
    offer.verification.notes = baseNotes ? `${baseNotes.replace(/\s+$/, '')} ${outcomeNote}` : outcomeNote;
  }

  console.log(`[promote-needs-review] checkedDate=${checkedDate} mode=${APPLY ? 'APPLY' : 'DRY RUN'}`);
  console.log(`  promote (${promoted.length}): ${promoted.join(', ') || '(none)'}`);
  console.log(`  review-excluded (${excluded.length}): ${excluded.join(', ') || '(none)'}`);
  console.log(`  noted-still-needs_review: ${noted.length}`);
  if (missing.length) console.log(`  MISSING from catalog (${missing.length}): ${missing.join(', ')}`);
  console.log(`  files touched: ${touchedFiles.size}`);

  if (!APPLY) {
    console.log('[promote-needs-review] Dry run only — re-run with --apply to write changes.');
    return;
  }

  for (const file of touchedFiles) {
    const entry = files.get(file);
    if (!entry) continue;
    fs.writeFileSync(file, `${JSON.stringify(entry.offers, null, 2)}${entry.trailingNewline ? '\n' : ''}`);
    console.log(`  wrote ${path.relative(ROOT_DIR, file)}`);
  }
  console.log('[promote-needs-review] Applied. Now update catalogStats/site-facts counts and run the gates.');
}

main();
