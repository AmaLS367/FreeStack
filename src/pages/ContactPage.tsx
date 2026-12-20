import React from 'react';
import { EDITORIAL_POLICY } from '../lib/verification/editorialPolicy';

interface ContactPageProps {
  onNavigate: (path: string) => void;
}

const CHANNELS = [
  {
    label: 'Support & corrections',
    hint: 'Wrong quota, dead link, or a listing that needs updating? Email us the offer name and the official source that disagrees.',
    email: EDITORIAL_POLICY.supportEmail,
  },
  {
    label: 'Legal & takedowns',
    hint: 'Trademark, logo, copyright, or listing-removal requests. Brand owners can also use the 48-hour logo policy on the Terms page.',
    email: EDITORIAL_POLICY.legalEmail,
  },
  {
    label: 'Security disclosures',
    hint: 'Report a vulnerability in thefreestack.com itself. Please do not include secrets or proof-of-concept payloads beyond what is needed to reproduce.',
    email: EDITORIAL_POLICY.securityEmail,
  },
] as const;

export function ContactPage({ onNavigate }: ContactPageProps) {
  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-9">
      <section className="bg-sky-blue rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
        <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
          Contact FreeStack
        </h1>
        <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl mt-2 sm:mt-3">
          FreeStack (thefreestack.com) is an independent, open-source directory maintained by{' '}
          {EDITORIAL_POLICY.editor.name} and contributors. There is no contact form and no account — email the right
          address below, or open a public issue on GitHub. For listing corrections, include the offer name and the
          official documentation URL that contradicts what we publish.
        </p>
      </section>

      <section aria-label="Contact channels" className="flex flex-col gap-3 sm:gap-4">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[28px] tracking-[-0.02em] text-midnight-mouth">
          Email us
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-4">
          {CHANNELS.map((channel) => (
            <article
              key={channel.email}
              className="bg-daylight rounded-[12px] sm:rounded-[18px] border border-midnight-mouth/10 p-3.5 sm:p-5 flex flex-col gap-1.5"
            >
              <h3 className="font-[var(--font-wallop)] font-bold text-[14px] sm:text-[17px] text-midnight-mouth">
                {channel.label}
              </h3>
              <p className="font-[var(--font-inter)] text-[12px] sm:text-[13.5px] leading-[1.5] text-ink/85">
                {channel.hint}
              </p>
              <address className="not-italic mt-auto pt-1">
                <a
                  href={`mailto:${channel.email}`}
                  className="font-[var(--font-mono)] text-[12px] sm:text-[13px] text-midnight-mouth underline underline-offset-4 hover:text-sky-blue"
                >
                  {channel.email}
                </a>
              </address>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9 flex flex-col gap-2 sm:gap-3">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[28px] tracking-[-0.02em] text-midnight-mouth">
          Public issue tracker
        </h2>
        <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15px] leading-[1.5] text-ink/85 max-w-3xl">
          Listing submissions, corrections, and broken-link reports are tracked in the open on GitHub so every fix is
          reviewable.{' '}
          <a
            href={EDITORIAL_POLICY.issuesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-midnight-mouth underline underline-offset-4 hover:text-sky-blue"
          >
            FreeStack GitHub Issues
          </a>{' '}
          — see also the{' '}
          <a
            href="/submit"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/submit');
            }}
            className="text-midnight-mouth underline underline-offset-4 hover:text-sky-blue"
          >
            submission guide
          </a>{' '}
          and our{' '}
          <a
            href="/methodology"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/methodology');
            }}
            className="text-midnight-mouth underline underline-offset-4 hover:text-sky-blue"
          >
            verification methodology
          </a>
          . For privacy grievances and data requests, use the{' '}
          <a
            href="/privacy-requests"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/privacy-requests');
            }}
            className="text-midnight-mouth underline underline-offset-4 hover:text-sky-blue"
          >
            Privacy Requests page
          </a>
          .
        </p>
      </section>
    </div>
  );
}
