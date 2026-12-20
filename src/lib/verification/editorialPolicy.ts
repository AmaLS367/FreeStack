/**
 * Public editorial policy for the verification catalog.
 * Keep lastReviewed in sync with the date shown on /about and in its JSON-LD.
 */
export const EDITORIAL_POLICY = {
  maintainer: 'FreeStack project, maintained in the open by the FreeStack Team and contributors',
  contactUrl: 'https://github.com/aniketkolse/FreeStack/issues/new',
  issuesUrl: 'https://github.com/aniketkolse/FreeStack/issues',
  supportEmail: 'support@thefreestack.com',
  legalEmail: 'legal@thefreestack.com',
  securityEmail: 'security@thefreestack.com',
  lastReviewed: '2026-12-20',
  editor: {
    name: 'FreeStack Team',
    role: 'Project maintainers and catalog editors',
    profileUrl: 'https://github.com/aniketkolse/FreeStack',
    reviewCadence:
      'Automated link checks run weekly; pricing, quota, and card-rule claims are rechecked on a rolling basis and every correction is reviewed in the open.',
  },
  namedEditor: {
    name: 'Aniket Kolsepatil',
    role: 'Founder & Catalog Maintainer',
    profileUrl: 'https://github.com/aniketkolse',
  },
  methodology: [
    'Find the limit, card rule, or eligibility claim in the provider’s own pricing or developer documentation.',
    'Record a verbatim quote, the official HTTPS source URL, and the date the check was performed.',
    'Publish the quota with its period and card requirement; leave unknowns labeled unknown.',
    'Recheck on a rolling basis and flag a listing as changed or expired when terms move.',
  ],
} as const;

export const BRAND_SHORT_DESCRIPTION =
  'FreeStack is an open-source, account-free directory of verified free developer tools, free AI APIs, MCP servers, and public APIs. Every listing cites official sources for its limits, payment card rules, and eligibility — no paid placements, no expiring trial bait.';

export const BRAND_LONG_DESCRIPTION =
  "FreeStack is an independent, open-source (AGPL-3.0), account-free directory of free developer tools, free AI and LLM APIs, Model Context Protocol (MCP) servers, public REST APIs, always-free cloud tiers, databases, learning materials, and student packs. Each listing documents its free tier from the provider's own pricing or documentation, records payment card and signup requirements explicitly — unknowns stay labeled unknown, never guessed — and separates permanent free plans from time-limited trials. Listings that have not passed human verification are flagged needs_review and excluded from search indexes. There are no paid placements, no affiliate links, and no login walls; the full catalog is published as an open dataset.";

