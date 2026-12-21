import fs from 'node:fs';
import {
  loadCategoriesFromDisk,
  loadOffersFromDisk,
  loadSourceRegistryFromDisk,
} from '../src/lib/data/nodeLoader';
import {
  generateDataQualityReport,
  validateCatalog,
  validateSourceRegistry,
} from '../src/lib/validation/offerValidator';
import { extractExtraRequirements, inferEvidenceType } from '../src/lib/seo/offerStructuredFacts';
import type { Offer } from '../src/types/resource';

/**
 * Optional structured metadata is optional by design: an honest "unknown" beats
 * a guessed value. Coverage is therefore compared against a committed baseline
 * (`data/structured-coverage.json`) so a *regression* is visible, without
 * nagging about fields that are legitimately unknown.
 */
const COVERAGE_BASELINE_PATH = 'data/structured-coverage.json';
const COVERAGE_REGRESSION_TOLERANCE_PP = 0.5;

interface CoverageRow {
  id: string;
  label: string;
  covered: number;
  total: number;
}

interface CoverageBaseline {
  recorded_at: string;
  fields: Array<{ id: string; coverage_percent: number }>;
}

function percent(covered: number, total: number): number {
  return total === 0 ? 100 : Number(((covered / total) * 100).toFixed(1));
}

function buildCoverageRows(offers: Offer[]): CoverageRow[] {
  const total = offers.length;
  const quotas = (offer: Offer): boolean =>
    Boolean(
      offer.access.quotas &&
        Object.values(offer.access.quotas).some((value) => value !== null && value !== undefined)
    );
  const cardKnown = (offer: Offer): boolean =>
    offer.access.requirements.card_required === 'not_required' ||
    offer.access.requirements.card_required === 'required';
  const evidenceType = (offer: Offer): boolean => Boolean(offer.metadata?.evidence_type);

  return [
    { id: 'quotas', label: 'access.quotas (any bound)', covered: offers.filter(quotas).length, total },
    {
      id: 'card_required',
      label: 'requirements.card_required (resolved)',
      covered: offers.filter(cardKnown).length,
      total,
    },
    { id: 'evidence_type', label: 'metadata.evidence_type', covered: offers.filter(evidenceType).length, total },
    {
      id: 'extra_requirements',
      label: 'extra requirements (phone/KYC/waitlist/commercial_use)',
      covered: offers.filter((offer) => {
        const extra = extractExtraRequirements(offer);
        return (
          (extra.phone_verification !== 'unknown' ||
            extra.id_kyc !== 'unknown' ||
            extra.waitlist !== 'unknown') &&
          extra.commercial_use !== 'unknown'
        );
      }).length,
      total,
    },
  ];
}

function main() {
  const categories = loadCategoriesFromDisk();
  const offers = loadOffersFromDisk();
  const registry = loadSourceRegistryFromDisk();

  console.log(
    `Loaded ${categories.length} categories, ${offers.length} resource files, and ${registry.sources.length} discovery sources.`
  );

  const catalogResult = validateCatalog(offers, categories);
  const registryResult = validateSourceRegistry(registry);

  // Check for stale verification dates (> 180 days) as an informational quality warning
  const staleCutoffMs = Date.now() - 180 * 24 * 60 * 60 * 1000;
  let staleCount = 0;
  for (const offer of offers) {
    if (offer.verification.last_verified_at) {
      const ts = Date.parse(`${offer.verification.last_verified_at}T00:00:00Z`);
      if (!Number.isNaN(ts) && ts < staleCutoffMs) {
        staleCount += 1;
      }
    }
  }

  const allErrors = [...catalogResult.errors, ...registryResult.errors];

  if (allErrors.length > 0) {
    console.error(`Validation failed with ${allErrors.length} error(s):`);
    for (const err of allErrors.slice(0, 50)) {
      console.error(`  - ${err}`);
    }
    if (allErrors.length > 50) {
      console.error(`  ... and ${allErrors.length - 50} more error(s).`);
    }
    process.exit(1);
  }

  const report = generateDataQualityReport(offers, categories);
  console.log(
    `Quality Report: ${report.verifiedCount}/${report.totalOffers} verified (${report.unverifiedCount} unverified, ${report.needsReviewCount} needs_review, ${staleCount} older than 180d), ${report.noCardCount} no-card, ${report.totalEvidenceClaims} cited claims (${report.highConfidenceClaims} high confidence).`
  );
  console.log(
    'All category registry checks, source registry policies, strict URL/text security checks, cross-record uniqueness, and Section 9 constraints passed.'
  );

  // Optional structured metadata is intentionally optional: report coverage and
  // warn when a metric drops below the floor so silent regressions are visible.
  const coverageRows = buildCoverageRows(offers);
  let baseline: CoverageBaseline | null = null;
  try {
    baseline = JSON.parse(fs.readFileSync(COVERAGE_BASELINE_PATH, 'utf-8')) as CoverageBaseline;
  } catch {
    baseline = null;
  }

  console.log('Structured metadata coverage (optional fields; unknown is honest, not missing):');
  for (const row of coverageRows) {
    const pct = percent(row.covered, row.total);
    const recorded = baseline?.fields.find((field) => field.id === row.id)?.coverage_percent;
    let flag = '';
    if (typeof recorded === 'number' && pct < recorded - COVERAGE_REGRESSION_TOLERANCE_PP) {
      flag = ` WARN: regressed from ${recorded}% (baseline ${baseline?.recorded_at})`;
    }
    console.log(`  - ${row.label}: ${row.covered}/${row.total} (${pct}%)${flag}`);
  }
  if (!baseline) {
    console.log(`  (no ${COVERAGE_BASELINE_PATH} baseline found — regression checks skipped)`);
  }

  const sourceDerivedEvidenceType = (offer: Offer) =>
    inferEvidenceType({ ...offer, metadata: { ...offer.metadata, evidence_type: undefined } });
  const evidenceTypeMismatches = offers.filter(
    (offer) =>
      offer.metadata?.evidence_type &&
      offer.evidence?.sources?.length &&
      sourceDerivedEvidenceType(offer) !== offer.metadata.evidence_type
  );
  if (evidenceTypeMismatches.length > 0) {
    console.warn(
      `  WARN: ${evidenceTypeMismatches.length} offer(s) declare metadata.evidence_type that disagrees with their evidence.sources[] types (first: ${evidenceTypeMismatches[0].identity.slug}).`
    );
  }
}

main();
