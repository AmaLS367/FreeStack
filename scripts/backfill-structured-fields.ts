import fs from 'node:fs';
import path from 'node:path';
import type { Offer } from '../src/types/resource.ts';
import {
  extractExtraRequirements,
  extractStructuredQuotas,
  inferEvidenceType,
} from '../src/lib/seo/offerStructuredFacts.ts';

/**
 * Phase 2.1 conservative backfill & gap exporter.
 *
 * Walks ALL `data/offers/**\/*.json` (including paired folders: `databases` +
 * `databases-backend`, `productivity` + `productivity-collaboration`,
 * `security` + `security-networking`) and reads `data/sources/registry.json`.
 *
 * - Writes unambiguous `access.quotas` / `metadata.evidence_type` ONLY for
 *   compact `data/offers/ai/*.json` records when `--write` is passed (avoiding
 *   unnecessary multi-megabyte churn on `awesome-mcp-servers-catalog.json`).
 * - Exports every remaining unknown field across all 8,468 offers to
 *   `data/gaps.csv`, prioritized by high-value category first:
 *   `ai-ml` -> `databases-backend` -> `cloud-hosting` -> `apis-integrations` -> rest.
 *
 * `data/gaps.csv` is a local working artifact: it is gitignored because it goes
 * stale the moment the catalog changes. Regenerate on demand with
 * `npm run gaps:export` (add `--write` to also backfill high-confidence fields).
 */

const CATEGORY_PRIORITY = new Map<string, number>([
  ['ai-ml', 0],
  ['databases-backend', 1],
  ['cloud-hosting', 2],
  ['apis-integrations', 3],
  ['developer-tools', 4],
  ['security-networking', 5],
  ['productivity-collaboration', 6],
  ['design-creative', 7],
  ['student-benefits', 8],
  ['learning', 9],
  ['mcp', 10],
]);

function walkJsonFiles(dir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkJsonFiles(full));
    else if (entry.name.endsWith('.json')) results.push(full);
  }
  return results.sort();
}

function csvCell(value: string | number | null | undefined): string {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function main() {
  const writeMode = process.argv.includes('--write');
  const root = process.cwd();
  const offersDir = path.join(root, 'data', 'offers');
  const registryPath = path.join(root, 'data', 'sources', 'registry.json');
  const registryCount = fs.existsSync(registryPath)
    ? (JSON.parse(fs.readFileSync(registryPath, 'utf8')).sources?.length ?? 0)
    : 0;

  const files = walkJsonFiles(offersDir);
  let totalOffers = 0;
  let updatedFiles = 0;
  let updatedRecords = 0;

  const gapRows: Array<{
    priority: number;
    category: string;
    slug: string;
    name: string;
    verification_status: string;
    evidence_type: string;
    missing_fields: string;
    official_url: string;
  }> = [];

  for (const filePath of files) {
    const rel = path.relative(root, filePath).replace(/\\/g, '/');
    const rawText = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(rawText);
    const isArray = Array.isArray(parsed);
    const list: Offer[] = isArray ? parsed : [parsed];
    let fileChanged = false;

    for (const offer of list) {
      totalOffers += 1;
      const evidenceType = inferEvidenceType(offer);
      const quotas = extractStructuredQuotas(offer);
      const extra = extractExtraRequirements(offer);

      const hasQuotas =
        quotas.rpm != null ||
        quotas.rpd != null ||
        quotas.tpm != null ||
        quotas.tpd != null ||
        quotas.context != null;

      // Conservative write-back ONLY to `data/offers/ai/` when explicitly requested
      if (writeMode && rel.startsWith('data/offers/ai/')) {
        let changed = false;
        if (!offer.metadata.evidence_type) {
          offer.metadata.evidence_type = evidenceType;
          changed = true;
        }
        if (hasQuotas) {
          const prev = JSON.stringify(offer.access.quotas ?? {});
          const next = JSON.stringify(quotas);
          if (prev !== next) {
            offer.access.quotas = quotas;
            changed = true;
          }
        }
        for (const key of ['phone_verification', 'id_kyc', 'waitlist'] as const) {
          if (extra[key] !== 'unknown' && offer.access.requirements[key] !== extra[key]) {
            offer.access.requirements[key] = extra[key];
            changed = true;
          }
        }
        if (extra.commercial_use !== 'unknown' && offer.access.commercial_use !== extra.commercial_use) {
          offer.access.commercial_use = extra.commercial_use;
          changed = true;
        }
        if (changed) {
          fileChanged = true;
          updatedRecords += 1;
        }
      }

      const missing: string[] = [];
      if (offer.access.requirements.card_required === 'unknown') missing.push('card_required');
      if (extra.phone_verification === 'unknown') missing.push('phone_verification');
      if (extra.id_kyc === 'unknown') missing.push('id_kyc');
      if (extra.waitlist === 'unknown') missing.push('waitlist');
      if (extra.commercial_use === 'unknown') missing.push('commercial_use');
      if (offer.classification.category === 'ai-ml') {
        if (quotas.rpm == null) missing.push('rpm');
        if (quotas.rpd == null) missing.push('rpd');
        if (quotas.tpm == null) missing.push('tpm');
        if (quotas.context == null) missing.push('context');
      }

      if (missing.length > 0) {
        gapRows.push({
          priority: CATEGORY_PRIORITY.get(offer.classification.category) ?? 99,
          category: offer.classification.category,
          slug: offer.identity.slug,
          name: offer.identity.name,
          verification_status: offer.verification.status,
          evidence_type: evidenceType,
          missing_fields: missing.join('|'),
          official_url: offer.links.official,
        });
      }
    }

    if (fileChanged) {
      const isPretty = rawText.includes('\n  ');
      fs.writeFileSync(
        filePath,
        JSON.stringify(isArray ? list : list[0], null, isPretty ? 2 : 0) + '\n',
        'utf8'
      );
      updatedFiles += 1;
    }
  }

  gapRows.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.slug.localeCompare(b.slug);
  });

  const csvLines = [
    'priority,category,slug,name,verification_status,evidence_type,missing_fields,official_url',
    ...gapRows.map((r) =>
      [
        r.priority,
        csvCell(r.category),
        csvCell(r.slug),
        csvCell(r.name),
        csvCell(r.verification_status),
        csvCell(r.evidence_type),
        csvCell(r.missing_fields),
        csvCell(r.official_url),
      ].join(',')
    ),
  ];

  const outCsv = path.join(root, 'data', 'gaps.csv');
  fs.writeFileSync(outCsv, csvLines.join('\n') + '\n', 'utf8');

  console.log(
    `[backfill] scanned=${totalOffers} offers across ${files.length} files (registry_sources=${registryCount})`
  );
  console.log(
    `[backfill] write=${writeMode} updated_files=${updatedFiles} updated_records=${updatedRecords}`
  );
  console.log(`[backfill] exported data/gaps.csv with ${gapRows.length} rows`);
}

main();
