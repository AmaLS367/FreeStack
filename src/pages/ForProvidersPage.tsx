import React, { useState } from 'react';
import { Award, Check, Copy, ExternalLink, FileCheck2, GitPullRequest, ShieldCheck } from 'lucide-react';
import { EDITORIAL_POLICY } from '../lib/verification/editorialPolicy';
import { TOTAL_OFFERS_COUNT, VERIFIED_OFFERS_COUNT } from '../lib/data/resources';
import { buildDynamicBadgeSnippets } from '../lib/seo/badgeIndex';
import { HubBackButton } from '../components/offers/HubLogoTile';

interface ForProvidersPageProps {
  onNavigate: (path: string) => void;
  onBack?: (fallbackPath?: string) => void;
}

const PROVIDER_ISSUE_URL =
  'https://github.com/aniketkolse/FreeStack/issues/new?template=provider_claim_update.yml';

export function ForProvidersPage({ onNavigate, onBack }: ForProvidersPageProps) {
  const [slugInput, setSlugInput] = useState('supabase-free-plan');
  const [copiedKey, setCopiedKey] = useState<'md' | 'html' | 'issue' | null>(null);

  const cleanSlug =
    slugInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\/[^/]+\/offer\//, '')
      .replace(/^\/?offer\//, '')
      .replace(/[^a-z0-9-]/g, '') || 'supabase-free-plan';

  const snippets = buildDynamicBadgeSnippets(cleanSlug, cleanSlug);
  const prefilledIssueUrl = `${PROVIDER_ISSUE_URL}&title=${encodeURIComponent(
    `[Provider Update]: ${cleanSlug}`
  )}`;

  const copyText = async (key: 'md' | 'html' | 'issue', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-7">
      <section className="bg-grass-green rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
        <div className="flex flex-col gap-2.5 sm:gap-3.5 max-w-3xl">
          <HubBackButton label="Back" fallbackHref="/" onBack={onBack} onNavigate={onNavigate} />
          <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
            For Providers &amp; Maintainers
          </h1>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
            FreeStack is free, open-source, and accepts zero paid placements or affiliate rankings. If you operate a listed tool, AI API, cloud tier, database, or MCP server, here is how we verify listings and how you can keep yours accurate.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
        <div className="bg-daylight rounded-[16px] sm:rounded-[22px] p-4 sm:p-6 border border-midnight-mouth/8 flex flex-col gap-2">
          <ShieldCheck className="w-5 h-5 text-midnight-mouth" aria-hidden="true" />
          <h2 className="font-[var(--font-wallop)] font-extrabold text-[16px] sm:text-[19px] text-midnight-mouth">
            How we verify listings
          </h2>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] leading-[1.5] text-ink/85">
            Every verified entry ({VERIFIED_OFFERS_COUNT.toLocaleString('en-US')} of {TOTAL_OFFERS_COUNT.toLocaleString('en-US')}) links to an official HTTPS pricing, docs, or repository URL. Payment card, phone, KYC, and waitlist rules stay marked <strong>unknown</strong> whenever official docs are silent — we never guess.
          </p>
        </div>

        <div className="bg-daylight rounded-[16px] sm:rounded-[22px] p-4 sm:p-6 border border-midnight-mouth/8 flex flex-col gap-2">
          <GitPullRequest className="w-5 h-5 text-midnight-mouth" aria-hidden="true" />
          <h2 className="font-[var(--font-wallop)] font-extrabold text-[16px] sm:text-[19px] text-midnight-mouth">
            Zero-login updates via GitHub
          </h2>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] leading-[1.5] text-ink/85">
            We run zero accounts on FreeStack. Claim a listing, update quotas, report deprecated free tiers, or request a logo update using our public provider template — citing an official HTTPS docs or pricing URL.
          </p>
          <a
            href={PROVIDER_ISSUE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto pt-2 inline-flex items-center gap-1.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13px] text-midnight-mouth underline underline-offset-4"
          >
            <span>Open Provider Update Form</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <div className="bg-daylight rounded-[16px] sm:rounded-[22px] p-4 sm:p-6 border border-midnight-mouth/8 flex flex-col gap-2">
          <FileCheck2 className="w-5 h-5 text-midnight-mouth" aria-hidden="true" />
          <h2 className="font-[var(--font-wallop)] font-extrabold text-[16px] sm:text-[19px] text-midnight-mouth">
            Legal &amp; trademark requests
          </h2>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] leading-[1.5] text-ink/85">
            Third-party logos are used strictly for nominative identification and excluded from our AGPL-3.0 license. Brand owners may request logo updates or removal via GitHub or{' '}
            <a
              href={`mailto:${EDITORIAL_POLICY.legalEmail}`}
              className="underline underline-offset-2 font-semibold text-midnight-mouth"
            >
              {EDITORIAL_POLICY.legalEmail}
            </a>
            .
          </p>
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-7 border border-midnight-mouth/8 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-midnight-mouth" aria-hidden="true" />
            <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[24px] text-midnight-mouth">
              Live status badge &amp; pre-filled correction link
            </h2>
          </div>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[14px] text-ink/80 max-w-3xl">
            Enter your FreeStack offer slug to generate your live SVG status badge (`Verified Free · YYYY-MM · No Card` / `Needs Review`) and a pre-filled GitHub correction URL for your maintainers.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <label htmlFor="provider-slug-input" className="font-[var(--font-wallop)] font-bold text-[13px] text-midnight-mouth shrink-0">
            Offer slug:
          </label>
          <input
            id="provider-slug-input"
            type="text"
            value={slugInput}
            onChange={(e) => setSlugInput(e.target.value)}
            placeholder="supabase-free-plan"
            className="w-full sm:max-w-sm bg-paper text-midnight-mouth font-mono text-[13px] rounded-[12px] px-3.5 py-2 border border-midnight-mouth/20 focus-visible:outline-2 focus-visible:outline-midnight-mouth"
          />
          <a
            href={prefilledIssueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13px] rounded-full px-4 py-2 spring-pill shrink-0"
          >
            <span>Update {cleanSlug}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="bg-paper rounded-[14px] p-3.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-[var(--font-wallop)] font-bold text-[13px] text-midnight-mouth">
                Markdown badge (GitHub README)
              </span>
              <button
                type="button"
                onClick={() => copyText('md', snippets.markdown)}
                className="inline-flex items-center gap-1 bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[11.5px] rounded-full px-2.5 py-1 cursor-pointer"
              >
                {copiedKey === 'md' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'md' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="font-mono text-[11.5px] text-ink bg-daylight/70 rounded-[10px] p-2.5 overflow-x-auto whitespace-pre-wrap break-all">
              {snippets.markdown}
            </pre>
          </div>

          <div className="bg-paper rounded-[14px] p-3.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-[var(--font-wallop)] font-bold text-[13px] text-midnight-mouth">
                HTML badge (Docs &amp; Pricing)
              </span>
              <button
                type="button"
                onClick={() => copyText('html', snippets.html)}
                className="inline-flex items-center gap-1 bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[11.5px] rounded-full px-2.5 py-1 cursor-pointer"
              >
                {copiedKey === 'html' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'html' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="font-mono text-[11.5px] text-ink bg-daylight/70 rounded-[10px] p-2.5 overflow-x-auto whitespace-pre-wrap break-all">
              {snippets.html}
            </pre>
          </div>
        </div>

        <div className="bg-paper rounded-[14px] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="font-[var(--font-wallop)] font-bold text-[12.5px] text-midnight-mouth">
              Pre-filled provider update URL
            </span>
            <code className="font-mono text-[11.5px] text-ink/80 break-all">
              {prefilledIssueUrl}
            </code>
          </div>
          <button
            type="button"
            onClick={() => copyText('issue', prefilledIssueUrl)}
            className="inline-flex items-center justify-center gap-1 bg-daylight border border-midnight-mouth/15 text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[11.5px] rounded-full px-3 py-1.5 cursor-pointer shrink-0"
          >
            {copiedKey === 'issue' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'issue' ? 'Copied' : 'Copy URL'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-3 text-[12.5px] sm:text-[13px] font-[var(--font-wallop)] font-semibold text-midnight-mouth">
          <a href="/badge" onClick={(e) => go(e, '/badge')} className="underline underline-offset-4">
            Explore all badge styles
          </a>
          <a href="/methodology" onClick={(e) => go(e, '/methodology')} className="underline underline-offset-4">
            Read verification methodology
          </a>
          <a href="/status" onClick={(e) => go(e, '/status')} className="underline underline-offset-4">
            View endpoint status
          </a>
        </div>
      </section>
    </div>
  );
}
