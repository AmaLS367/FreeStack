import { EDITORIAL_POLICY } from '../verification/editorialPolicy.ts';

export type ReportCategory =
  | 'broken_offer'
  | 'wrong_details'
  | 'site_ux'
  | 'takedown_legal';

export interface ReportContext {
  pagePath: string;
  offerName?: string;
  offerSlug?: string;
  defaultCategory?: ReportCategory;
}

export interface ReportCategoryMeta {
  id: ReportCategory;
  label: string;
  description: string;
  recipientEmail: string;
  subjectTag: string;
  placeholder: string;
  allowPublicGithubIssue: boolean;
}

export const REPORT_CATEGORIES: readonly ReportCategoryMeta[] = [
  {
    id: 'broken_offer',
    label: 'Offer not working / expired',
    description: 'Dead link, discontinued free tier, or promo no longer available.',
    recipientEmail: EDITORIAL_POLICY.supportEmail,
    subjectTag: '[Broken Offer]',
    placeholder: 'Example: Official signup link returns 404 or the free tier was removed on...',
    allowPublicGithubIssue: true,
  },
  {
    id: 'wrong_details',
    label: 'Wrong limits or card rule',
    description: 'Quota, pricing model, student rule, or credit-card requirement changed.',
    recipientEmail: EDITORIAL_POLICY.supportEmail,
    subjectTag: '[Outdated Limits]',
    placeholder: 'Example: Free tier now requires a credit card or monthly limit changed to...',
    allowPublicGithubIssue: true,
  },
  {
    id: 'site_ux',
    label: 'Website bug or UX feedback',
    description: 'Layout glitch, broken filter/search, accessibility issue, or suggestion.',
    recipientEmail: EDITORIAL_POLICY.supportEmail,
    subjectTag: '[Website Feedback]',
    placeholder: 'Example: On mobile Safari the filter menu overlaps... or Suggestion: ...',
    allowPublicGithubIssue: true,
  },
  {
    id: 'takedown_legal',
    label: 'Takedown / legal complaint',
    description: 'Copyright notice, trademark/logo removal (48h target), or privacy grievance.',
    recipientEmail: EDITORIAL_POLICY.legalEmail,
    subjectTag: '[Takedown / Legal]',
    placeholder: 'Include the affected URL, reason for takedown/removal, and authorization details...',
    allowPublicGithubIssue: false,
  },
] as const;

export function getReportCategoryMeta(category: ReportCategory): ReportCategoryMeta {
  return REPORT_CATEGORIES.find((item) => item.id === category) ?? REPORT_CATEGORIES[0];
}

/** Minimum useful detail per category — empty/placeholder reports are blocked in the UI. */
export const REPORT_DETAILS_MIN_LENGTH: Record<ReportCategory, number> = {
  broken_offer: 10,
  wrong_details: 15,
  site_ux: 10,
  takedown_legal: 20,
};

export const REPORT_DETAILS_MAX_LENGTH = 2000;

/**
 * Returns a user-facing validation error, or null when the details are
 * submittable. The modal gates Email/GitHub/Copy actions on this so a report
 * is never submitted with placeholder text for an empty description.
 */
export function validateReportDetails(category: ReportCategory, details: string): string | null {
  const len = details.trim().length;
  const min = REPORT_DETAILS_MIN_LENGTH[category];
  if (len < min) {
    return `Please add a few more details (at least ${min} characters) so we can act on this report.`;
  }
  if (len > REPORT_DETAILS_MAX_LENGTH) {
    return `Please shorten the details to at most ${REPORT_DETAILS_MAX_LENGTH.toLocaleString('en-US')} characters.`;
  }
  return null;
}

export interface ReportDraft {
  recipientEmail: string;
  subject: string;
  body: string;
  mailtoHref: string;
  githubIssueHref: string;
  clipboardText: string;
}

const CANONICAL_SITE_ORIGIN = 'https://thefreestack.com';

export function buildReportDraft(params: {
  category: ReportCategory;
  context: ReportContext;
  details: string;
}): ReportDraft {
  const meta = getReportCategoryMeta(params.category);
  const cleanPath = params.context.pagePath.startsWith('/')
    ? params.context.pagePath
    : `/${params.context.pagePath}`;
  const pageUrl = `${CANONICAL_SITE_ORIGIN}${cleanPath}`;
  const cleanDetails = params.details.trim().slice(0, 2000);

  const subjectTarget = params.context.offerName
    ? `${params.context.offerName} (${params.context.offerSlug ?? cleanPath})`
    : cleanPath === '/'
      ? 'FreeStack Homepage'
      : `FreeStack (${cleanPath})`;

  const subject = `${meta.subjectTag} ${subjectTarget}`.slice(0, 180);

  const lines = [
    `Category: ${meta.label}`,
    `Page URL: ${pageUrl}`,
    ...(params.context.offerName ? [`Offer: ${params.context.offerName}`] : []),
    ...(params.context.offerSlug ? [`Offer Slug: ${params.context.offerSlug}`] : []),
    '',
    'Details:',
    cleanDetails || '(Please describe the issue or feedback here)',
  ];

  const body = lines.join('\n');
  const mailtoHref = `mailto:${meta.recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const githubIssueHref = `${EDITORIAL_POLICY.contactUrl}?title=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const clipboardText = `To: ${meta.recipientEmail}\nSubject: ${subject}\n\n${body}`;

  return {
    recipientEmail: meta.recipientEmail,
    subject,
    body,
    mailtoHref,
    githubIssueHref,
    clipboardText,
  };
}
