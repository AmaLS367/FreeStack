import type { Category, Offer } from '../../types/resource.ts';
import {
  extractExtraRequirements,
  extractStructuredQuotas,
  inferEvidenceType,
} from './offerStructuredFacts.ts';
import needsReviewAudit from '../../../docs/seo/needs-review-audit.json' with { type: 'json' };

export interface NumericSummary {
  count: number;
  min: number | null;
  median: number | null;
  max: number | null;
}

export interface CategoryStatRow {
  slug: string;
  name: string;
  total: number;
  verified: number;
  needsReview: number;
  noCard: number;
}

export interface StateReportStats {
  totalOffers: number;
  verifiedCount: number;
  needsReviewCount: number;
  cardRequiredCounts: {
    not_required: number;
    required: number;
    unknown: number;
  };
  phoneCounts: {
    not_required: number;
    required: number;
    unknown: number;
  };
  kycCounts: {
    not_required: number;
    required: number;
    unknown: number;
  };
  evidenceTypeCounts: {
    pricing_doc: number;
    docs: number;
    github_repo: number;
    other: number;
  };
  llmStats: {
    total: number;
    rpm: NumericSummary;
    rpd: NumericSummary;
    tpm: NumericSummary;
    context: NumericSummary;
  };
  needsReviewAuditSummary: {
    checkedDate: string;
    total: number;
    promote: number;
    no_statement: number;
    fetch_failed: number;
  };
  categoryRows: CategoryStatRow[];
  latestVerifiedAt: string | null;
}

function summarizeNumbers(values: number[]): NumericSummary {
  if (values.length === 0) {
    return { count: 0, min: null, median: null, max: null };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  return {
    count: sorted.length,
    min: sorted[0],
    median,
    max: sorted[sorted.length - 1],
  };
}

export function computeStateReportStats(
  offers: readonly Offer[],
  categories: readonly Category[]
): StateReportStats {
  let verifiedCount = 0;
  let needsReviewCount = 0;
  const cardRequiredCounts = { not_required: 0, required: 0, unknown: 0 };
  const phoneCounts = { not_required: 0, required: 0, unknown: 0 };
  const kycCounts = { not_required: 0, required: 0, unknown: 0 };
  const evidenceTypeCounts = { pricing_doc: 0, docs: 0, github_repo: 0, other: 0 };

  const rpmVals: number[] = [];
  const rpdVals: number[] = [];
  const tpmVals: number[] = [];
  const ctxVals: number[] = [];
  let llmTotal = 0;
  let latestVerifiedAt: string | null = null;

  const byCat = new Map<string, CategoryStatRow>();
  for (const cat of categories) {
    byCat.set(cat.slug, {
      slug: cat.slug,
      name: cat.name,
      total: 0,
      verified: 0,
      needsReview: 0,
      noCard: 0,
    });
  }

  for (const offer of offers) {
    const isVerified = offer.verification.status === 'verified';
    if (isVerified) verifiedCount += 1;
    if (offer.verification.status === 'needs_review') needsReviewCount += 1;

    const card = offer.access.requirements.card_required;
    if (card === 'not_required' || card === 'required' || card === 'unknown') {
      cardRequiredCounts[card] += 1;
    } else {
      cardRequiredCounts.unknown += 1;
    }

    const extra = extractExtraRequirements(offer);
    phoneCounts[extra.phone_verification] += 1;
    kycCounts[extra.id_kyc] += 1;

    const evType = inferEvidenceType(offer);
    evidenceTypeCounts[evType] += 1;

    const catRow = byCat.get(offer.classification.category);
    if (catRow) {
      catRow.total += 1;
      if (isVerified) catRow.verified += 1;
      if (offer.verification.status === 'needs_review') catRow.needsReview += 1;
      if (card === 'not_required') catRow.noCard += 1;
    }

    if (offer.classification.category === 'ai-ml') {
      llmTotal += 1;
      const q = extractStructuredQuotas(offer);
      if (q.rpm != null) rpmVals.push(q.rpm);
      if (q.rpd != null) rpdVals.push(q.rpd);
      if (q.tpm != null) tpmVals.push(q.tpm);
      if (q.context != null) ctxVals.push(q.context);
    }

    const lv = offer.verification.last_verified_at;
    if (lv && (!latestVerifiedAt || lv > latestVerifiedAt)) {
      latestVerifiedAt = lv;
    }
  }

  const auditRaw = needsReviewAudit as {
    checkedDate?: string;
    total?: number;
    summary?: { promote?: number; no_statement?: number; fetch_failed?: number };
  };

  return {
    totalOffers: offers.length,
    verifiedCount,
    needsReviewCount,
    cardRequiredCounts,
    phoneCounts,
    kycCounts,
    evidenceTypeCounts,
    llmStats: {
      total: llmTotal,
      rpm: summarizeNumbers(rpmVals),
      rpd: summarizeNumbers(rpdVals),
      tpm: summarizeNumbers(tpmVals),
      context: summarizeNumbers(ctxVals),
    },
    needsReviewAuditSummary: {
      checkedDate: auditRaw.checkedDate ?? 'unknown',
      total: auditRaw.total ?? needsReviewCount,
      promote: auditRaw.summary?.promote ?? 0,
      no_statement: auditRaw.summary?.no_statement ?? 0,
      fetch_failed: auditRaw.summary?.fetch_failed ?? 0,
    },
    categoryRows: categories.map(
      (cat) =>
        byCat.get(cat.slug) ?? {
          slug: cat.slug,
          name: cat.name,
          total: 0,
          verified: 0,
          needsReview: 0,
          noCard: 0,
        }
    ),
    latestVerifiedAt,
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface BarDatum {
  label: string;
  value: number;
  color: string;
}

/**
 * Generates an accessible, CSP-safe inline SVG horizontal bar chart with zero
 * client JavaScript overhead.
 */
export function buildHorizontalBarSvg(title: string, bars: readonly BarDatum[]): string {
  const width = 640;
  const barHeight = 24;
  const rowGap = 14;
  const topPad = 14;
  const labelWidth = 175;
  const rightPad = 72;
  const trackWidth = width - labelWidth - rightPad;
  const height = topPad * 2 + bars.length * (barHeight + rowGap) - rowGap;
  const maxVal = Math.max(1, ...bars.map((b) => b.value));

  const rows = bars
    .map((b, idx) => {
      const y = topPad + idx * (barHeight + rowGap);
      const w = Math.max(2, Math.round((b.value / maxVal) * trackWidth));
      return [
        `<text x="0" y="${y + 16}" font-family="Inter, Arial, sans-serif" font-size="13" fill="#101014" font-weight="600">${escapeXml(b.label)}</text>`,
        `<rect x="${labelWidth}" y="${y}" width="${trackWidth}" height="${barHeight}" rx="6" fill="#eceae3" />`,
        `<rect x="${labelWidth}" y="${y}" width="${w}" height="${barHeight}" rx="6" fill="${b.color}" />`,
        `<text x="${labelWidth + trackWidth + 10}" y="${y + 16}" font-family="JetBrains Mono, monospace" font-size="12.5" fill="#101014" font-weight="700">${b.value.toLocaleString('en-US')}</text>`,
      ].join('');
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${escapeXml(title)}" style="max-width:640px;height:auto;display:block">${rows}</svg>`;
}

export function buildStateReportCsv(stats: StateReportStats): string {
  const lines = [
    'category_slug,category_name,total,verified,needs_review,no_card',
    ...stats.categoryRows.map((r) =>
      [
        r.slug,
        `"${r.name.replace(/"/g, '""')}"`,
        r.total,
        r.verified,
        r.needsReview,
        r.noCard,
      ].join(',')
    ),
  ];
  return lines.join('\n') + '\n';
}
