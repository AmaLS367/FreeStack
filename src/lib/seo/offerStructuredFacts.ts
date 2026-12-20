import type {
  CommercialUseState,
  Offer,
  OfferEvidenceType,
  RequirementState,
  StructuredQuotas,
} from '../../types/resource.ts';

/**
 * Shared deterministic parser for structured facts already present inside an
 * offer record. Never fabricates data or guesses `"not_required"` when silent.
 */

export function inferEvidenceType(offer: Offer): OfferEvidenceType {
  if (offer.metadata?.evidence_type) return offer.metadata.evidence_type;

  const sources = offer.evidence?.sources ?? [];
  const sourceTypes = new Set(sources.map((s) => s.source_type));
  if (sourceTypes.has('official_pricing')) return 'pricing_doc';
  if (sourceTypes.has('official_repo')) return 'github_repo';
  if (
    sourceTypes.has('official_docs') ||
    sourceTypes.has('student_page') ||
    sourceTypes.has('official_terms')
  ) {
    return 'docs';
  }

  const urls = [offer.links?.pricing, offer.links?.documentation, offer.links?.official].filter(
    (u): u is string => typeof u === 'string' && u.length > 0
  );
  for (const url of urls) {
    const lower = url.toLowerCase();
    if (lower.includes('pricing') || lower.includes('/plans')) return 'pricing_doc';
    if (lower.includes('github.com/') || lower.includes('gitlab.com/')) return 'github_repo';
    if (lower.includes('docs.') || lower.includes('/docs') || lower.includes('developer.')) {
      return 'docs';
    }
  }
  return 'other';
}

export function formatEvidenceTypeLabel(type: OfferEvidenceType): string {
  switch (type) {
    case 'pricing_doc':
      return 'Official pricing page';
    case 'docs':
      return 'Official documentation';
    case 'github_repo':
      return 'Official GitHub repository';
    default:
      return 'Official link';
  }
}

function parseScaledNumber(rawNum: string, suffix?: string): number | null {
  const cleaned = rawNum.replace(/,/g, '').trim();
  const base = Number(cleaned);
  if (!Number.isFinite(base) || base < 0) return null;
  const s = (suffix ?? '').toLowerCase();
  if (s === 'k') return Math.round(base * 1_000);
  if (s === 'm') return Math.round(base * 1_000_000);
  if (s === 'b') return Math.round(base * 1_000_000_000);
  return Math.round(base);
}

/**
 * Extracts strictly unambiguous numeric quotas (`rpm`, `rpd`, `tpm`, `tpd`, `context`)
 * from an offer's existing structured `access.free_limits` entries.
 */
export function extractStructuredQuotas(offer: Offer): StructuredQuotas {
  const existing = offer.access?.quotas ?? {};
  const result: StructuredQuotas = { ...existing };

  for (const lim of offer.access?.free_limits ?? []) {
    const name = String(lim.name ?? '').trim();
    const valStr = lim.value === null || lim.value === undefined ? '' : String(lim.value).trim();
    const period = String(lim.period ?? '').trim();
    const combined = `${name} ${valStr} ${period}`;

    if (result.rpm == null) {
      const m = combined.match(/\b(\d[\d,]*(?:\.\d+)?)\s*([kmb])?\s*(?:rpm|req(?:uests?)?\s*(?:\/|per)\s*min(?:ute)?)\b/i);
      if (m) result.rpm = parseScaledNumber(m[1], m[2]);
    }
    if (result.rpd == null) {
      const m = combined.match(/\b(\d[\d,]*(?:\.\d+)?)\s*([kmb])?\s*(?:rpd|req(?:uests?)?\s*(?:\/|per)\s*day)\b/i);
      if (m) result.rpd = parseScaledNumber(m[1], m[2]);
    }
    if (result.tpm == null) {
      const m = combined.match(/\b(\d[\d,]*(?:\.\d+)?)\s*([kmb])?\s*(?:tpm|tokens?\s*(?:\/|per)\s*min(?:ute)?)\b/i);
      if (m) result.tpm = parseScaledNumber(m[1], m[2]);
    }
    if (result.tpd == null) {
      const m = combined.match(/\b(\d[\d,]*(?:\.\d+)?)\s*([kmb])?\s*(?:tpd|tokens?\s*(?:\/|per)\s*day)\b/i);
      if (m) result.tpd = parseScaledNumber(m[1], m[2]);
    }
    if (result.context == null && /context/i.test(name)) {
      const m = `${valStr} ${period}`.match(/\b(\d[\d,]*(?:\.\d+)?)\s*([kmb])?\b/i);
      if (m) {
        const parsed = parseScaledNumber(m[1], m[2]);
        if (parsed && parsed >= 512) result.context = parsed;
      }
    }
  }

  return result;
}

/**
 * Conservatively detects explicit requirements from existing verified notes.
 * Returns `'unknown'` whenever the record does not state a rule explicitly —
 * NEVER guesses `'not_required'`.
 */
export function extractExtraRequirements(offer: Offer): {
  phone_verification: RequirementState;
  id_kyc: RequirementState;
  waitlist: RequirementState;
  commercial_use: CommercialUseState;
} {
  const req = offer.access?.requirements;
  const text = [
    req?.payment_method_notes ?? '',
    offer.eligibility?.conditions ?? '',
    ...(offer.access?.restrictions ?? []),
  ]
    .join(' ')
    .toLowerCase();

  let phone_verification: RequirementState = req?.phone_verification ?? 'unknown';
  if (phone_verification === 'unknown') {
    if (/\bno phone(?:\s+number|\s+verification)?\b|\bphone(?: verification)? not required\b/.test(text)) {
      phone_verification = 'not_required';
    } else if (/\bphone(?:\s+number)?\s+verification\b|\bverify\s+(?:your\s+)?phone\b|\bsms verification\b/.test(text)) {
      phone_verification = 'required';
    }
  }

  let id_kyc: RequirementState = req?.id_kyc ?? 'unknown';
  if (id_kyc === 'unknown') {
    if (/\bno kyc\b|\bno id verification\b/.test(text)) {
      id_kyc = 'not_required';
    } else if (/\bkyc required\b|\bidentity verification\b|\bgovernment id\b|\bpassport\b/.test(text)) {
      id_kyc = 'required';
    }
  }

  let waitlist: RequirementState = req?.waitlist ?? 'unknown';
  if (waitlist === 'unknown') {
    if (/\bno waitlist\b|\binstant access\b/.test(text)) {
      waitlist = 'not_required';
    } else if (/\bwaitlist\b|\binvite[- ]only\b/.test(text)) {
      waitlist = 'required';
    }
  }

  let commercial_use: CommercialUseState = offer.access?.commercial_use ?? 'unknown';
  if (commercial_use === 'unknown') {
    if (/\bnon-commercial only\b|\bno commercial use\b|\bpersonal use only\b|\bnot for commercial\b/.test(text)) {
      commercial_use = 'not_allowed';
    } else if (/\bcommercial use allowed\b|\bcommercial projects allowed\b/.test(text)) {
      commercial_use = 'allowed';
    }
  }

  return { phone_verification, id_kyc, waitlist, commercial_use };
}

/**
 * Explicit check for the "Zero friction" collection filter.
 * Strict honesty: returns `true` ONLY when card, phone, KYC, and waitlist are
 * ALL explicitly `'not_required'`, and flags unknowns separately so users
 * never mistake an unstated rule for a guaranteed pass.
 */
export function assessZeroFriction(offer: Offer): {
  passesStrict: boolean;
  noCardKnown: boolean;
  unknownFields: string[];
} {
  const req = offer.access?.requirements;
  const extra = extractExtraRequirements(offer);
  const unknownFields: string[] = [];

  if (req?.card_required === 'unknown') unknownFields.push('card');
  if (extra.phone_verification === 'unknown') unknownFields.push('phone');
  if (extra.id_kyc === 'unknown') unknownFields.push('id_kyc');
  if (extra.waitlist === 'unknown') unknownFields.push('waitlist');

  const noCardKnown = req?.card_required === 'not_required';
  const passesStrict =
    noCardKnown &&
    extra.phone_verification === 'not_required' &&
    extra.id_kyc === 'not_required' &&
    extra.waitlist === 'not_required';

  return { passesStrict, noCardKnown, unknownFields };
}

export function formatQuotaNumber(num: number | null | undefined): string {
  if (num == null || !Number.isFinite(num)) return 'Unknown';
  if (num >= 1_000_000) return `${Number((num / 1_000_000).toFixed(2))}M`;
  if (num >= 1_000) return `${Number((num / 1_000).toFixed(1))}K`;
  return num.toLocaleString('en-US');
}
