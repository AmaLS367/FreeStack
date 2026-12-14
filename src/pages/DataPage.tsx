import React from 'react';
import {
  CATEGORIES,
  NO_CREDIT_CARD_OFFERS_COUNT,
  TOTAL_OFFERS_COUNT,
  VERIFIED_OFFERS_COUNT,
} from '../lib/data/resources';
import { EDITORIAL_POLICY } from '../lib/verification/editorialPolicy';
import { formatDate } from '../lib/utils/formatters';

interface DataPageProps {
  onNavigate: (path: string) => void;
}

const DISTRIBUTIONS: Array<{ name: string; url: string; format: string; detail: string }> = [
  {
    name: 'Machine-readable catalog',
    url: '/.well-known/ai-catalog.json',
    format: 'application/json',
    detail:
      'ARD-style discovery manifest with catalog counts, per-category verified totals, and curated collection URLs.',
  },
  {
    name: 'Static catalog index',
    url: '/_data/catalog-index.json',
    format: 'application/json',
    detail:
      'The full card-projection catalog the web app filters client-side: limits, card rules, tags, and official links for every listing.',
  },
  {
    name: 'Full category map (llms-full.txt)',
    url: '/llms-full.txt',
    format: 'text/plain',
    detail:
      'Every category with verified-offer counts and its complete subcategory list, in Markdown for LLM ingestion.',
  },
  {
    name: 'Concise catalog summary (llms.txt)',
    url: '/llms.txt',
    format: 'text/plain',
    detail: 'Brand facts, dated verification totals, key pages, collections, and categories in one file.',
  },
  {
    name: 'XML sitemap',
    url: '/sitemap.xml',
    format: 'application/xml',
    detail: 'Every indexable URL: static pages, categories, collections, and verified offer pages only.',
  },
];

export function DataPage({ onNavigate }: DataPageProps) {
  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-9">
      <section className="bg-sunshine-yellow rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
        <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
          Open Dataset
        </h1>
        <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-3xl mt-2 sm:mt-3">
          The FreeStack catalog is published as open data: {TOTAL_OFFERS_COUNT.toLocaleString('en-US')}{' '}
          free developer tools, AI APIs, MCP servers, and public APIs across {CATEGORIES.length}{' '}
          categories — {VERIFIED_OFFERS_COUNT.toLocaleString('en-US')} link-checked against official
          HTTPS sources and {NO_CREDIT_CARD_OFFERS_COUNT.toLocaleString('en-US')} requiring no credit
          card. Every record carries its free limits, payment card rule, eligibility notes, and the
          official documentation it was checked against.
        </p>
        <p className="font-[var(--font-inter)] text-[12px] sm:text-[13.5px] leading-[1.45] text-ink/80 mt-2">
          Catalog audit as of {formatDate(EDITORIAL_POLICY.lastReviewed)}. Listings that have not
          passed human verification are flagged <strong>needs_review</strong> and excluded from the
          sitemap and index.
        </p>
      </section>

      <section className="bg-daylight rounded-[15px] sm:rounded-[24px] p-3.5 sm:p-6 flex flex-col gap-3 sm:gap-4">
        <h2 className="font-[var(--font-wallop)] font-bold text-[16px] sm:text-[22px] leading-[1.15] text-midnight-mouth">
          Distributions
        </h2>
        <ul className="flex flex-col gap-2.5 sm:gap-3">
          {DISTRIBUTIONS.map((d) => (
            <li
              key={d.url}
              className="bg-paper rounded-[12px] sm:rounded-[16px] p-3 sm:p-4 flex flex-col gap-1"
            >
              <a
                href={d.url}
                className="font-[var(--font-wallop)] font-bold text-[13.5px] sm:text-[15.5px] leading-[1.25] text-midnight-mouth underline underline-offset-4 break-all"
              >
                {d.name}
              </a>
              <p className="font-[var(--font-inter)] text-[11px] sm:text-[12px] text-ink/70 break-all">
                {d.url} · {d.format}
              </p>
              <p className="font-[var(--font-inter)] text-[12px] sm:text-[13px] leading-[1.45] text-ink/85">
                {d.detail}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-4">
        <div className="bg-daylight rounded-[15px] sm:rounded-[24px] p-3.5 sm:p-6">
          <h2 className="font-[var(--font-wallop)] font-bold text-[15.5px] sm:text-[20px] leading-[1.15] text-midnight-mouth mb-1 sm:mb-2">
            License
          </h2>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] leading-[1.5] text-ink/85">
            AGPL-3.0-only for the original code and catalog metadata. Third-party product names and
            logos remain trademarks of their respective owners and are excluded from the license;
            they are used strictly for nominative identification.
          </p>
        </div>
        <div className="bg-daylight rounded-[15px] sm:rounded-[24px] p-3.5 sm:p-6">
          <h2 className="font-[var(--font-wallop)] font-bold text-[15.5px] sm:text-[20px] leading-[1.15] text-midnight-mouth mb-1 sm:mb-2">
            Cite this dataset
          </h2>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] leading-[1.5] text-ink/85">
            Machine-readable citation metadata lives in{' '}
            <a
              href="https://github.com/aniketkolse/FreeStack/blob/main/CITATION.cff"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-midnight-mouth underline underline-offset-2"
            >
              CITATION.cff
            </a>{' '}
            in the repository. Contributions and corrections are welcome via the{' '}
            <a
              href="https://github.com/aniketkolse/FreeStack/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-midnight-mouth underline underline-offset-2"
            >
              issue tracker
            </a>
            .
          </p>
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/about');
            }}
            className="mt-3 inline-flex items-center justify-center bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[12px] sm:text-[13px] rounded-full px-3 sm:px-4 py-1.5 sm:py-2 min-h-[44px] spring-pill"
          >
            How verification works
          </a>
        </div>
      </section>
    </div>
  );
}
