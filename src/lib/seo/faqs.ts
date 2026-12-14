import type { Category, Offer } from '../../types/resource';

export interface SeoFaqItem {
  question: string;
  answer: string;
}

/**
 * High-intent global FAQ items for the FreeStack homepage.
 * Kept in a dedicated lightweight module so HomePage stays well under the JS budget
 * while matching the homepage FAQPage JSON-LD 1:1.
 */
export const HOME_FAQ_ITEMS: readonly SeoFaqItem[] = [
  {
    question: 'What is FreeStack?',
    answer:
      'FreeStack is an open-source, login-free directory of 8,458 free developer tools, 108 free AI & LLM APIs, 5,000 Model Context Protocol (MCP) servers, 2,424 public APIs, always-free cloud hosting, databases, courses, and student packs—each labeled with real limits and payment card rules.',
  },
  {
    question: 'Do FreeStack developer tools require a credit card?',
    answer:
      'Over 99% of listings in FreeStack (8,430 tools, MCP servers, and public APIs) require no credit card. You can browse all no-card options directly in our No-Credit-Card collection or filter any category by payment card requirement.',
  },
  {
    question: 'How is FreeStack better than static lists like free-for.dev or public-apis?',
    answer:
      'Instead of scrolling flat markdown pages with broken links, FreeStack gives you instant search, 97.7% live HTTP-200 link verification, structured free-tier quotas, explicit credit card and .edu student rules, MCP language/scope filters, CORS and no-API-key filters, and zero trial-only bait.',
  },
  {
    question: 'Does FreeStack require an account or track my bookmarks?',
    answer:
      'No. FreeStack is 100% account-free, cookie-free, and tracker-free. Your saved developer stack stays privately in your own browser storage and can be exported or erased anytime.',
  },
];

/**
 * Builds high-intent FAQ entries for an Offer page so search engines and AI
 * answer engines can extract direct answers to "Is X free?", "Does X need a card?",
 * and "What are X's limits?".
 */
export function buildOfferFaqItems(offer: Offer, category?: Category): SeoFaqItem[] {
  const name = offer.identity.name;
  const cardRule = offer.access.requirements.card_required;
  const cardAnswer =
    cardRule === 'not_required'
      ? `No. ${name} does not require a credit or debit card to start using its free tier according to FreeStack's catalog metadata.`
      : cardRule === 'required'
        ? `Yes. ${name} requires a payment card for account verification or billing protection even on its free plan.`
        : `Payment card requirements for ${name} are not explicitly confirmed in public documentation; verify on ${offer.identity.provider}'s official pricing page before signing up.`;

  const limitsSummary =
    offer.access.free_limits.length > 0
      ? offer.access.free_limits
          .slice(0, 4)
          .map(
            (l) =>
              `${l.name}: ${l.value === null ? 'Free' : String(l.value)}${l.period ? ` (${l.period})` : ''}`
          )
          .join('; ')
      : `${offer.classification.pricing_model.replace(/_/g, ' ')} access under ${offer.identity.provider}'s published free terms`;

  const validityType = offer.access.validity.type.replace(/_/g, ' ');
  const durationSuffix = offer.access.validity.duration
    ? ` (${offer.access.validity.duration})`
    : '';
  const expiryAnswer =
    offer.access.validity.type === 'ongoing'
      ? `${name} is categorized as ${validityType}${durationSuffix} access under the ${offer.classification.pricing_model.replace(/_/g, ' ')} model, though providers may update quotas at any time.`
      : `${name} has ${validityType}${durationSuffix} validity. Check the official pricing page linked on FreeStack for current renewal or expiration rules.`;

  return [
    {
      question: `Is ${name} free without a credit card?`,
      answer: cardAnswer,
    },
    {
      question: `What are the free tier limits for ${name}?`,
      answer: `${name} (${category?.name ?? offer.classification.category}) includes: ${limitsSummary}.`,
    },
    {
      question: `Does ${name} free access expire?`,
      answer: expiryAnswer,
    },
  ];
}
