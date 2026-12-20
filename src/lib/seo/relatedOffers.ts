import type { Offer } from '../../types/resource.ts';

function normalizeTagSet(offer: Offer): Set<string> {
  const out = new Set<string>();
  for (const tag of offer.classification.tags ?? []) {
    const clean = tag.trim().toLowerCase();
    // Skip generic boilerplate tags that add noise to similarity scoring
    if (!clean || clean === 'no card' || clean === 'free') continue;
    out.add(clean);
  }
  return out;
}

function getProviderKey(offer: Offer): string {
  return offer.identity.provider.trim().toLowerCase();
}

/**
 * Computes a deterministic topical relevance score between `target` and `candidate`
 * strictly from verified structured metadata (never alphabetical proximity).
 */
export function scoreOfferRelevance(
  target: Offer,
  candidate: Offer,
  targetTags: Set<string> = normalizeTagSet(target)
): number {
  let score = 0;

  if (candidate.classification.category === target.classification.category) {
    score += 10;
  }
  if (candidate.classification.subcategory === target.classification.subcategory) {
    score += 8;
  }
  if (candidate.classification.resource_type === target.classification.resource_type) {
    score += 4;
  }
  if (candidate.classification.pricing_model === target.classification.pricing_model) {
    score += 2;
  }
  if (
    candidate.access.requirements.card_required === target.access.requirements.card_required &&
    target.access.requirements.card_required === 'not_required'
  ) {
    score += 1;
  }

  let sharedTags = 0;
  for (const tag of candidate.classification.tags ?? []) {
    const clean = tag.trim().toLowerCase();
    if (clean && targetTags.has(clean)) {
      sharedTags += 1;
    }
  }
  score += Math.min(sharedTags, 5) * 3;

  // Prefer verified & featured offers on ties, and slightly diversify providers so
  // users see genuine alternatives rather than 6 models from the same vendor only.
  if (candidate.verification.status === 'verified') score += 2;
  if (candidate.metadata.featured) score += 2;
  if (getProviderKey(candidate) !== getProviderKey(target)) score += 1;

  return score;
}

/**
 * Returns the top `limit` relevance-ranked related offers within the same category.
 * Uses deterministic tie-breaking (featured, verified, slug).
 */
export function getRelatedOffers(
  target: Offer,
  sameCategoryPool: readonly Offer[],
  limit = 6
): Offer[] {
  if (limit <= 0 || sameCategoryPool.length === 0) return [];
  const targetSlug = target.identity.slug;
  const targetTags = normalizeTagSet(target);

  const scored: Array<{ offer: Offer; score: number }> = [];
  for (const candidate of sameCategoryPool) {
    if (candidate.identity.slug === targetSlug) continue;
    scored.push({ offer: candidate, score: scoreOfferRelevance(target, candidate, targetTags) });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const featDiff = Number(Boolean(b.offer.metadata.featured)) - Number(Boolean(a.offer.metadata.featured));
    if (featDiff !== 0) return featDiff;
    return a.offer.identity.slug.localeCompare(b.offer.identity.slug);
  });

  return scored.slice(0, limit).map((entry) => entry.offer);
}

/**
 * Returns a deterministic, same-category crawl-ring slice of `ringSize` offers.
 * Ordering the category by `(subcategory, slug)` and shifting forward by `ringSize`
 * guarantees every offer inside the category receives `ringSize` internal inlinks
 * (zero orphans) while keeping 100% of links inside the same topical category.
 */
export function getSameCategoryRing(
  target: Offer,
  sameCategoryPool: readonly Offer[],
  ringSize = 24
): Offer[] {
  if (sameCategoryPool.length <= 1 || ringSize <= 0) return [];

  const ordered = [...sameCategoryPool].sort((a, b) => {
    const subCmp = a.classification.subcategory.localeCompare(b.classification.subcategory);
    if (subCmp !== 0) return subCmp;
    return a.identity.slug.localeCompare(b.identity.slug);
  });

  const idx = ordered.findIndex((o) => o.identity.slug === target.identity.slug);
  if (idx === -1) return [];

  const picks: Offer[] = [];
  for (let step = 1; step < ordered.length && picks.length < ringSize; step += 1) {
    picks.push(ordered[(idx + step) % ordered.length]);
  }
  return picks;
}
