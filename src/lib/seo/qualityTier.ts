import type { Offer } from '../../types/resource.ts';

export type QualityTier = 'tier1_rich' | 'tier2_standard' | 'tier3_thin';

export type QualityTemplate = 'llm-api' | 'mcp' | 'public-api' | 'other';

export interface QualityTierAssessment {
  tier: QualityTier;
  template: QualityTemplate;
  reasons: string[];
  descriptionLength: number;
  effectiveDescriptionLength: number;
  limitCount: number;
  sourceCount: number;
  claimCount: number;
}

const QUANTIFIED_QUOTA_RE = /\b\d[\d,.]*\s*(?:k|m|b|gb|mb|tb|kb|ms|req|request|token|rpm|tpm|rpd|call|hour|day|month|year|min|minute|second|user|seat|project|row|query|credit|gb-s|email|domain|page|build|node|worker|storage|ram|cpu|vcpu|bandwidth|file|repo|team|free|%|x)\b/i;
const MCP_BOILERPLATE_TAIL_RE = /\s+[A-Z][^.]*\bMCP server\s*\([^)]*\)\.\s*$/;
const GENERIC_PUBLIC_API_LIMIT_RE = /^public api access$/i;

export function getOfferTemplate(offer: Offer): QualityTemplate {
  const cat = offer.classification.category;
  if (cat === 'ai-ml') return 'llm-api';
  if (cat === 'mcp') return 'mcp';
  if (cat === 'apis-integrations') return 'public-api';
  return 'other';
}

function getEffectiveDescriptionLength(offer: Offer, template: QualityTemplate): number {
  const raw = offer.description.trim();
  if (template === 'mcp') {
    return raw.replace(MCP_BOILERPLATE_TAIL_RE, '').trim().length;
  }
  return raw.length;
}

/**
 * Pure deterministic quality classifier for offer detail pages.
 * Strips generated boilerplate tails before measuring prose depth and gates
 * the opt-in `QUALITY_TIER_NOINDEX` feature flag (which defaults OFF so no
 * verified page is deindexed silently).
 */
export function assessOfferQualityTier(offer: Offer): QualityTierAssessment {
  const template = getOfferTemplate(offer);
  const desc = offer.description.trim();
  const descriptionLength = desc.length;
  const effectiveDescriptionLength = getEffectiveDescriptionLength(offer, template);
  const limitCount = offer.access.free_limits.length;

  const hasQuantifiedLimit = offer.access.free_limits.some((l) => {
    if (typeof l.value === 'number' && Number.isFinite(l.value)) return true;
    if (typeof l.value === 'string' && QUANTIFIED_QUOTA_RE.test(l.value)) return true;
    if (QUANTIFIED_QUOTA_RE.test(l.name)) return true;
    return false;
  });

  const hasNonGenericLimit = offer.access.free_limits.some(
    (l) => !GENERIC_PUBLIC_API_LIMIT_RE.test(l.name.trim())
  );

  const sourceCount = offer.evidence?.sources?.length ?? 0;
  const claimCount = offer.evidence?.claims?.length ?? 0;
  const hasSpecificLink = Boolean(offer.links.pricing || offer.links.documentation);

  const reasons: string[] = [];
  if (effectiveDescriptionLength < 70) reasons.push('short_description');
  if (!hasQuantifiedLimit) reasons.push('no_quantified_quota');
  if (!hasNonGenericLimit && limitCount <= 1) reasons.push('generic_limit_only');
  if (claimCount < 1) reasons.push('no_evidence_claims');
  if (sourceCount < 1) reasons.push('no_evidence_sources');

  // Tier 1: uniquely detailed pages with quantified quotas or rich prose + official links.
  if (
    sourceCount >= 1 &&
    (hasQuantifiedLimit
      ? effectiveDescriptionLength >= 60
      : effectiveDescriptionLength >= 130 && (claimCount >= 1 || hasSpecificLink))
  ) {
    return {
      tier: 'tier1_rich',
      template,
      reasons: [],
      descriptionLength,
      effectiveDescriptionLength,
      limitCount,
      sourceCount,
      claimCount,
    };
  }

  // Tier 3 (thin): short stub descriptions lacking quantified quotas or substantive limits.
  const isThinStub =
    (template === 'public-api' &&
      !hasQuantifiedLimit &&
      effectiveDescriptionLength < 90 &&
      !hasNonGenericLimit) ||
    (template === 'mcp' && !hasQuantifiedLimit && effectiveDescriptionLength < 60) ||
    (template !== 'public-api' &&
      template !== 'mcp' &&
      !hasQuantifiedLimit &&
      effectiveDescriptionLength < 55);

  if (isThinStub) {
    if (reasons.length === 0) reasons.push('thin_content_stub');
    return {
      tier: 'tier3_thin',
      template,
      reasons,
      descriptionLength,
      effectiveDescriptionLength,
      limitCount,
      sourceCount,
      claimCount,
    };
  }

  return {
    tier: 'tier2_standard',
    template,
    reasons,
    descriptionLength,
    effectiveDescriptionLength,
    limitCount,
    sourceCount,
    claimCount,
  };
}

/**
 * Feature flag for Phase 1.7 quality-tier noindex.
 * Defaults to OFF (`false`) unless explicitly set to `'true'`.
 */
export function isQualityTierNoindexEnabled(envValue?: string): boolean {
  const val = envValue ?? (typeof process !== 'undefined' ? process.env?.QUALITY_TIER_NOINDEX : undefined);
  return val === 'true';
}

export function shouldNoindexForQualityTier(offer: Offer, flagEnabled: boolean): boolean {
  if (!flagEnabled) return false;
  return assessOfferQualityTier(offer).tier === 'tier3_thin';
}
