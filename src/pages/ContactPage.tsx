import React from 'react';
import { LifeBuoy, Scale, ShieldAlert } from 'lucide-react';
import { EDITORIAL_POLICY } from '../lib/verification/editorialPolicy';

interface ContactPageProps {
  onNavigate: (path: string) => void;
}

const CHANNELS = [
  {
    icon: LifeBuoy,
    title: 'Support & corrections',
    email: EDITORIAL_POLICY.supportEmail,
    subject: '[Support] FreeStack',
    detail:
      'General questions, a limit or card rule that looks wrong, a dead official link, or a tool to submit. Corrections against official provider documentation are reviewed in the open.',
  },
  {
    icon: Scale,
    title: 'Legal, takedowns & trademarks',
    email: EDITORIAL_POLICY.legalEmail,
    subject: '[Takedown / Legal] FreeStack',
    detail:
      'Trademark or logo removal requests, takedown complaints, and privacy-law requests (GDPR, CCPA/CPRA, India DPDP). Logo or listing requests are acted on promptly.',
  },
  {
    icon: ShieldAlert,
    title: 'Security reports',
    email: EDITORIAL_POLICY.securityEmail,
    subject: '[Security] FreeStack',
    detail:
      'Responsible disclosure of vulnerabilities affecting this site. Please describe the issue and reproduction steps; do not include other people’s personal data.',
  },
];

export function ContactPage({ onNavigate }: ContactPageProps) {
  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-9">
      <section className="bg-sky-blue rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
        <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
          Contact FreeStack
        </h1>
        <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-3xl mt-2 sm:mt-3">
          FreeStack is maintained in the open by {EDITORIAL_POLICY.editor.name} (
          {EDITORIAL_POLICY.editor.role}) and contributors. Pick the channel that matches your
          message below — support, legal, and security mail go to separate inboxes so nothing is
          routed to the wrong queue.
        </p>
        <p className="font-[var(--font-inter)] text-[12px] sm:text-[13.5px] leading-[1.45] text-ink/80 mt-2">
          Prefer the public tracker? Open an issue on{' '}
          <a
            href="https://github.com/aniketkolse/FreeStack/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-midnight-mouth underline underline-offset-2"
          >
            GitHub
          </a>{' '}
          — corrections to catalog data are reviewed and applied in the open.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-4">
        {CHANNELS.map((c) => (
          <div
            key={c.email}
            className="bg-daylight rounded-[15px] sm:rounded-[24px] p-3.5 sm:p-6 flex flex-col gap-2"
          >
            <c.icon className="w-6 h-6 text-midnight-mouth" aria-hidden="true" />
            <h2 className="font-[var(--font-wallop)] font-bold text-[15.5px] sm:text-[19px] leading-[1.2] text-midnight-mouth">
              {c.title}
            </h2>
            <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] leading-[1.5] text-ink/85 flex-1">
              {c.detail}
            </p>
            <a
              href={`mailto:${c.email}?subject=${encodeURIComponent(c.subject)}`}
              className="inline-flex items-center justify-center bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[12px] sm:text-[13px] rounded-full px-3 sm:px-4 py-1.5 sm:py-2 min-h-[44px] spring-pill break-all"
            >
              {c.email}
            </a>
          </div>
        ))}
      </section>

      <section className="bg-daylight rounded-[15px] sm:rounded-[24px] p-3.5 sm:p-6 flex flex-col gap-2">
        <h2 className="font-[var(--font-wallop)] font-bold text-[15.5px] sm:text-[20px] leading-[1.15] text-midnight-mouth">
          Privacy requests without email
        </h2>
        <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] leading-[1.5] text-ink/85 max-w-3xl">
          FreeStack stores bookmarks and preferences only in your browser — there is no account and
          nothing to delete server-side. The privacy portal explains what stays on your device and
          lets you export or erase your local state.
        </p>
        <a
          href="/privacy-requests"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/privacy-requests');
          }}
          className="mt-1 inline-flex w-fit items-center justify-center bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[12px] sm:text-[13px] rounded-full px-3 sm:px-4 py-1.5 sm:py-2 min-h-[44px] spring-pill"
        >
          Open Privacy Requests
        </a>
      </section>
    </div>
  );
}
