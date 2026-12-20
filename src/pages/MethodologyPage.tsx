import React from 'react';
import { EDITORIAL_POLICY } from '../lib/verification/editorialPolicy';
import { TOTAL_OFFERS_COUNT } from '../lib/data/resources';

interface MethodologyPageProps {
  onNavigate: (path: string) => void;
}

export function MethodologyPage({ onNavigate }: MethodologyPageProps) {
  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-9">
      <section className="bg-sky-blue rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
        <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
          How FreeStack verifies free tools
        </h1>
        <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl mt-2 sm:mt-3">
          FreeStack (thefreestack.com) is an independent, open-source directory — not freestack.co.uk or
          freestack.tools. Every one of its {TOTAL_OFFERS_COUNT.toLocaleString('en-US')} listings is checked against
          the provider&rsquo;s own documentation before it is published as verified. This page explains exactly how
          &ldquo;free&rdquo; and &ldquo;no credit card&rdquo; are decided, how often listings are re-checked, and how
          to report an error. Last reviewed{' '}
          <time dateTime={EDITORIAL_POLICY.lastReviewed}>{EDITORIAL_POLICY.lastReviewed}</time>.
        </p>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9 flex flex-col gap-2.5 sm:gap-4">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[28px] tracking-[-0.02em] text-midnight-mouth">
          How a listing becomes verified
        </h2>
        <ol className="flex flex-col gap-2 sm:gap-3 font-[var(--font-inter)] text-[12.5px] sm:text-[15px] leading-[1.5] text-ink/85 list-none">
          {EDITORIAL_POLICY.methodology.map((step, index) => (
            <li key={step} className="flex gap-2.5">
              <strong className="font-[var(--font-wallop)] text-midnight-mouth shrink-0">{index + 1}.</strong>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15px] leading-[1.5] text-ink/85">
          {EDITORIAL_POLICY.editor.reviewCadence}
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
        <article className="bg-daylight rounded-[12px] sm:rounded-[18px] border border-midnight-mouth/10 p-3.5 sm:p-5 flex flex-col gap-1.5">
          <h3 className="font-[var(--font-wallop)] font-bold text-[14px] sm:text-[17px] text-midnight-mouth">
            What counts as &ldquo;free&rdquo;
          </h3>
          <p className="font-[var(--font-inter)] text-[12px] sm:text-[13.5px] leading-[1.5] text-ink/85">
            Permanent free tiers, completely free services, open-source software, and verified student benefits.
            Time-limited trials and expiring credits are never presented as permanent free tiers. If the official
            docs are silent on a limit or a card rule, the listing says &ldquo;unknown&rdquo; instead of guessing.
          </p>
        </article>
        <article className="bg-daylight rounded-[12px] sm:rounded-[18px] border border-midnight-mouth/10 p-3.5 sm:p-5 flex flex-col gap-1.5">
          <h3 className="font-[var(--font-wallop)] font-bold text-[14px] sm:text-[17px] text-midnight-mouth">
            Listings that are not verified yet
          </h3>
          <p className="font-[var(--font-inter)] text-[12px] sm:text-[13.5px] leading-[1.5] text-ink/85">
            Entries that have not passed human verification against official sources are flagged{' '}
            <code className="font-[var(--font-mono)]">needs_review</code>, excluded from search indexes and the
            sitemap, and promoted only after a checker confirms the free claim on the provider&rsquo;s own pages.
          </p>
        </article>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9 flex flex-col gap-2 sm:gap-3">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[28px] tracking-[-0.02em] text-midnight-mouth">
          Report an error
        </h2>
        <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15px] leading-[1.5] text-ink/85 max-w-3xl">
          Found a stale quota, a wrong card rule, or a dead official link? Email{' '}
          <a
            href={`mailto:${EDITORIAL_POLICY.supportEmail}`}
            className="text-midnight-mouth underline underline-offset-4 hover:text-sky-blue"
          >
            {EDITORIAL_POLICY.supportEmail}
          </a>{' '}
          with the listing name and the official URL that shows the current terms, or open an issue in the{' '}
          <a
            href={EDITORIAL_POLICY.issuesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-midnight-mouth underline underline-offset-4 hover:text-sky-blue"
          >
            public issue tracker
          </a>
          . Responsible maintainer:{' '}
          <a
            href={EDITORIAL_POLICY.namedEditor.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-midnight-mouth underline underline-offset-4 hover:text-sky-blue"
          >
            {EDITORIAL_POLICY.namedEditor.name}
          </a>{' '}
          — {EDITORIAL_POLICY.namedEditor.role} ({EDITORIAL_POLICY.editor.name}). See also our{' '}
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/about');
            }}
            className="text-midnight-mouth underline underline-offset-4 hover:text-sky-blue"
          >
            About &amp; verification policy
          </a>{' '}
          and{' '}
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/contact');
            }}
            className="text-midnight-mouth underline underline-offset-4 hover:text-sky-blue"
          >
            contact page
          </a>
          .
        </p>
      </section>
    </div>
  );
}
