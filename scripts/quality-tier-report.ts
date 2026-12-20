import { loadOffersFromDisk } from '../src/lib/data/nodeLoader.ts';
import {
  assessOfferQualityTier,
  isQualityTierNoindexEnabled,
  type QualityTemplate,
  type QualityTier,
} from '../src/lib/seo/qualityTier.ts';

function main() {
  const offers = loadOffersFromDisk();
  const flagEnabled = isQualityTierNoindexEnabled();

  const matrix: Record<QualityTemplate, Record<QualityTier | 'total' | 'verified' | 'needs_review' | 'exact_dup_desc', number>> = {
    'llm-api': { total: 0, verified: 0, needs_review: 0, tier1_rich: 0, tier2_standard: 0, tier3_thin: 0, exact_dup_desc: 0 },
    mcp: { total: 0, verified: 0, needs_review: 0, tier1_rich: 0, tier2_standard: 0, tier3_thin: 0, exact_dup_desc: 0 },
    'public-api': { total: 0, verified: 0, needs_review: 0, tier1_rich: 0, tier2_standard: 0, tier3_thin: 0, exact_dup_desc: 0 },
    other: { total: 0, verified: 0, needs_review: 0, tier1_rich: 0, tier2_standard: 0, tier3_thin: 0, exact_dup_desc: 0 },
  };

  const descCounts = new Map<string, number>();
  for (const offer of offers) {
    const key = offer.description.trim().toLowerCase();
    descCounts.set(key, (descCounts.get(key) ?? 0) + 1);
  }

  const thinSamples: Record<QualityTemplate, string[]> = {
    'llm-api': [],
    mcp: [],
    'public-api': [],
    other: [],
  };

  let verifiedThin = 0;
  for (const offer of offers) {
    const assessment = assessOfferQualityTier(offer);
    const row = matrix[assessment.template];
    row.total += 1;
    if (offer.verification.status === 'verified') row.verified += 1;
    if (offer.verification.status === 'needs_review') row.needs_review += 1;
    row[assessment.tier] += 1;
    if ((descCounts.get(offer.description.trim().toLowerCase()) ?? 0) > 1) {
      row.exact_dup_desc += 1;
    }
    if (assessment.tier === 'tier3_thin') {
      if (offer.verification.status === 'verified') verifiedThin += 1;
      if (thinSamples[assessment.template].length < 5) {
        thinSamples[assessment.template].push(offer.identity.slug);
      }
    }
  }

  console.log(`=== FreeStack Quality-Tier Report ===`);
  console.log(`Flag QUALITY_TIER_NOINDEX: ${flagEnabled ? 'ON (true)' : 'OFF (default)'}`);
  console.log(`Total offers: ${offers.length}`);
  console.log('');
  for (const [template, row] of Object.entries(matrix) as Array<[QualityTemplate, typeof matrix['other']]>) {
    console.log(
      `${template.padEnd(11)} total=${String(row.total).padStart(4)}  verified=${String(row.verified).padStart(4)}  needs_review=${String(row.needs_review).padStart(3)}  tier1_rich=${String(row.tier1_rich).padStart(4)}  tier2_standard=${String(row.tier2_standard).padStart(4)}  tier3_thin=${String(row.tier3_thin).padStart(4)}  exact_dup_desc=${String(row.exact_dup_desc).padStart(3)}`
    );
    if (thinSamples[template].length > 0) {
      console.log(`  sample tier3_thin: ${thinSamples[template].join(', ')}`);
    }
  }

  const totalThin =
    matrix['llm-api'].tier3_thin +
    matrix.mcp.tier3_thin +
    matrix['public-api'].tier3_thin +
    matrix.other.tier3_thin;
  console.log('');
  console.log(`Total tier3_thin: ${totalThin} (${((totalThin / offers.length) * 100).toFixed(1)}%), of which verified=${verifiedThin}`);
}

main();
