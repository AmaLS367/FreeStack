import React from 'react';
import { Award, CheckCircle2, ExternalLink, GitPullRequest, Home, MessageSquarePlus } from 'lucide-react';
import { EDITORIAL_POLICY } from '../lib/verification/editorialPolicy';

interface SubmitPageProps {
  onNavigate: (path: string) => void;
}

const SUBMISSION_CHECKS = [
  'Genuinely free ongoing plan, open-source project, public API, MCP server, or verified student benefit — zero expiring trial-only bait.',
  'Direct official HTTPS documentation or pricing URL proving the free quota and eligibility.',
  'Clear payment card status (not required, required, or explicitly unknown — never guessed).',
  'No duplicate listing already present in the FreeStack catalog.',
] as const;

export function SubmitPage({ onNavigate }: SubmitPageProps) {
  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const issueUrl = `${EDITORIAL_POLICY.issuesUrl}/new?title=${encodeURIComponent(
    '[Submit Tool] '
  )}&body=${encodeURIComponent(
    '### Tool / Server Name\n\n### Category (AI Models, MCP, APIs, Cloud, Databases, Dev Tools, Frontend, Learning, Students, Security, Productivity)\n\n### Official Pricing / Docs HTTPS URL\n\n### Free Tier Limits\n\n### Credit Card Required?\n- [ ] Not required\n- [ ] Required\n- [ ] Unknown\n'
  )}`;

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-8">
      <section className="bg-grass-green rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
        <div className="flex flex-col gap-2 sm:gap-3 max-w-3xl">
          <a
            href="/"
            onClick={(e) => go(e, '/')}
            className="inline-flex items-center gap-1.5 self-start bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[11.5px] sm:text-[13px] rounded-full px-2.5 sm:px-3.5 py-1 sm:py-1.5 min-h-[28px] sm:min-h-[32px] spring-pill"
          >
            <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
            <span>Home</span>
          </a>
          <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
            Submit a free developer tool or MCP server
          </h1>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
            FreeStack is completely free to submit to — zero paid placements, zero sponsored rankings, and zero listing fees. Every submission is checked against primary official HTTPS documentation before publishing.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="w-10 h-10 rounded-[12px] bg-sunshine-yellow flex items-center justify-center">
              <MessageSquarePlus className="w-5 h-5 text-midnight-mouth" aria-hidden="true" />
            </div>
            <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[22px] text-midnight-mouth">
              Option 1: Open a GitHub Issue
            </h2>
            <p className="font-[var(--font-inter)] text-[13px] sm:text-[14.5px] leading-[1.5] text-ink/85">
              Fastest way to suggest a free developer tool, AI/LLM API, public API, cloud tier, or MCP server. No JSON formatting needed — just share the official URL and free limits.
            </p>
          </div>
          <a
            href={issueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 self-start bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[13px] sm:text-[14.5px] rounded-full px-4 sm:px-5 py-2.5 min-h-[40px] spring-pill"
          >
            <span>Submit via GitHub Issue</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="w-10 h-10 rounded-[12px] bg-sky-blue flex items-center justify-center">
              <GitPullRequest className="w-5 h-5 text-midnight-mouth" aria-hidden="true" />
            </div>
            <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[22px] text-midnight-mouth">
              Option 2: Submit a Pull Request
            </h2>
            <p className="font-[var(--font-inter)] text-[13px] sm:text-[14.5px] leading-[1.5] text-ink/85">
              Contributors and maintainers can add a validated JSON file directly under{' '}
              <code className="font-mono bg-paper px-1.5 py-0.5 rounded text-[12px]">data/offers/</code>{' '}
              and run <code className="font-mono bg-paper px-1.5 py-0.5 rounded text-[12px]">npm run validate:data</code>.
            </p>
          </div>
          <a
            href="https://github.com/aniketkolse/FreeStack"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 self-start bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[13px] sm:text-[14.5px] rounded-full px-4 sm:px-5 py-2.5 min-h-[40px] spring-pill"
          >
            <span>Open FreeStack Repository</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-7 flex flex-col gap-3">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[24px] text-midnight-mouth">
          Listing requirements &amp; verification policy
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
          {SUBMISSION_CHECKS.map((item) => (
            <li
              key={item}
              className="bg-paper rounded-[14px] p-3.5 flex items-start gap-2.5 font-[var(--font-inter)] text-[13px] sm:text-[14px] leading-[1.45] text-ink/90"
            >
              <CheckCircle2 className="w-4.5 h-4.5 text-midnight-mouth shrink-0 mt-0.5" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="pt-2 flex flex-wrap items-center gap-2.5">
          <a
            href="/badge"
            onClick={(e) => go(e, '/badge')}
            className="inline-flex items-center gap-1.5 bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[13px] rounded-full px-4 py-2 spring-pill"
          >
            <Award className="w-4 h-4" aria-hidden="true" />
            <span>Already listed? Grab your README badge</span>
          </a>
          <a
            href="/about"
            onClick={(e) => go(e, '/about')}
            className="inline-flex items-center gap-1.5 bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[13px] rounded-full px-4 py-2 spring-pill"
          >
            <span>Read verification policy</span>
          </a>
        </div>
      </section>
    </div>
  );
}
