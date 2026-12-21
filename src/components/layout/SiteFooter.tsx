import React from 'react';
import { FreeStackLogo } from '../illustrations/TocaStickers';
import { EDITORIAL_POLICY } from '../../lib/verification/editorialPolicy';
import { prefetchRouteWithData } from '../../lib/router/routePrefetch';

/**
 * Contact channels shown in the footer, ordered for its two-column layout —
 * left: Support & corrections, then Public issue tracker; right: Security
 * disclosures, then Legal & takedowns. Rendered as plain text with
 * `mailto:`/`https:` links so search engines and AI crawlers reading the server
 * HTML (without JavaScript) can reach the team. Addresses come from
 * EDITORIAL_POLICY — the same source the Organization JSON-LD and the legal
 * pages use — so they cannot drift apart.
 *
 * No phone number or postal address is listed: FreeStack publishes neither, and
 * inventing one would mislead readers and machines alike.
 */
const CONTACT_CHANNELS = [
  {
    label: 'Support & corrections',
    text: EDITORIAL_POLICY.supportEmail,
    href: `mailto:${EDITORIAL_POLICY.supportEmail}?subject=%5BFreeStack%5D%20Support%20request`,
    external: false,
  },
  {
    label: 'Security disclosures',
    text: EDITORIAL_POLICY.securityEmail,
    href: `mailto:${EDITORIAL_POLICY.securityEmail}?subject=%5BFreeStack%5D%20Security%20disclosure`,
    external: false,
  },
  {
    label: 'Public issue tracker',
    text: 'FreeStack GitHub Issues',
    href: EDITORIAL_POLICY.issuesUrl,
    external: true,
  },
  {
    label: 'Legal & takedowns',
    text: EDITORIAL_POLICY.legalEmail,
    href: `mailto:${EDITORIAL_POLICY.legalEmail}?subject=%5BFreeStack%5D%20Takedown%20or%20legal%20notice`,
    external: false,
  },
] as const;

interface SiteFooterProps {
  onNavigate: (path: string) => void;
  onOpenReport?: () => void;
}

export function SiteFooter({ onNavigate, onOpenReport }: SiteFooterProps) {
  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };
  const warmProps = (path: string) => ({
    onMouseEnter: () => prefetchRouteWithData(path),
    onFocus: () => prefetchRouteWithData(path),
    onPointerDown: () => prefetchRouteWithData(path),
  });

  return (
    <footer className="w-full bg-paper pt-5 sm:pt-8 md:pt-12 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-[max(2rem,env(safe-area-inset-bottom))] md:pb-12">
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="bg-daylight rounded-[18px] sm:rounded-[28px] p-4 sm:p-8 md:p-10 flex flex-col gap-5 sm:gap-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-8 items-start">
            {/* Left: Compact stacked Capital-F logo + FreeStack tagline */}
            <div className="lg:col-span-4 flex flex-col gap-2 sm:gap-3">
              <a
                href="/"
                onClick={(e) => go(e, '/')}
                className="inline-flex w-fit min-h-[34px] sm:min-h-[38px] items-center"
                aria-label="FreeStack Home"
              >
                <span className="sm:hidden">
                  <FreeStackLogo size="sm" />
                </span>
                <span className="hidden sm:inline-flex">
                  <FreeStackLogo size="lg" />
                </span>
              </a>
              <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[14.5px] leading-[1.45] sm:leading-[1.5] text-ink/85 max-w-sm">
                One place for everything free that helps you build, learn and create — with real limits, card rules, and source evidence.
              </p>
            </div>

            {/* Right: 4 columns including Legal & Privacy */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
              <div>
                <p className="font-[var(--font-wallop)] font-bold text-[13.5px] sm:text-[16px] leading-[1.2] text-midnight-mouth mb-1.5 sm:mb-2">
                  Directory
                </p>
                <ul className="flex flex-col gap-0 sm:gap-0.5">
                  {[
                    { label: 'Home', path: '/' },
                    { label: 'Explore All', path: '/explore' },
                    { label: 'Categories', path: '/categories' },
                    { label: 'Learning', path: '/learning' },
                    { label: 'Student Benefits', path: '/students' },
                    { label: 'Changelog', path: '/changelog' },
                  ].map((link) => (
                    <li key={link.path}>
                      <a
                        href={link.path}
                        onClick={(e) => go(e, link.path)}
                        {...warmProps(link.path)}
                        className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-[var(--font-wallop)] font-bold text-[13.5px] sm:text-[16px] leading-[1.2] text-midnight-mouth mb-1.5 sm:mb-2">
                  Popular Stacks
                </p>
                <ul className="flex flex-col gap-0 sm:gap-0.5">
                  {[
                    { label: 'AI Models', path: '/category/ai-ml' },
                    { label: 'MCP Servers', path: '/category/mcp' },
                    { label: 'APIs', path: '/category/apis-integrations' },
                    { label: 'Frontend & Design', path: '/category/design-creative' },
                    { label: 'Cloud & Hosting', path: '/category/cloud-hosting' },
                    { label: 'Databases', path: '/category/databases-backend' },
                    { label: 'Developer Tools', path: '/category/developer-tools' },
                    { label: 'Security & Networking', path: '/category/security-networking' },
                    { label: 'Productivity', path: '/category/productivity-collaboration' },
                  ].map((link) => (
                    <li key={link.path}>
                      <a
                        href={link.path}
                        onClick={(e) => go(e, link.path)}
                        {...warmProps(link.path)}
                        className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-[var(--font-wallop)] font-bold text-[13.5px] sm:text-[16px] leading-[1.2] text-midnight-mouth mb-1.5 sm:mb-2">
                  Curated &amp; Trust
                </p>
                <ul className="flex flex-col gap-0 sm:gap-0.5">
                  <li>
                    <a
                      href="/collections"
                      onClick={(e) => go(e, '/collections')}
                      {...warmProps('/collections')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      All Curated Stacks
                    </a>
                  </li>
                  <li>
                    <a
                      href="/collections/no-credit-card"
                      onClick={(e) => go(e, '/collections/no-credit-card')}
                      {...warmProps('/collections/no-credit-card')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      No-Card Resources
                    </a>
                  </li>
                  <li>
                    <a
                      href="/collections/free-llm-apis"
                      onClick={(e) => go(e, '/collections/free-llm-apis')}
                      {...warmProps('/collections/free-llm-apis')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Free LLM APIs
                    </a>
                  </li>
                  <li>
                    <a
                      href="/collections/no-api-key-apis"
                      onClick={(e) => go(e, '/collections/no-api-key-apis')}
                      {...warmProps('/collections/no-api-key-apis')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      No-API-Key APIs
                    </a>
                  </li>
                  <li>
                    <a
                      href="/collections/official-mcp-servers"
                      onClick={(e) => go(e, '/collections/official-mcp-servers')}
                      {...warmProps('/collections/official-mcp-servers')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Official MCP Servers
                    </a>
                  </li>
                  <li>
                    <a
                      href="/alternatives"
                      onClick={(e) => go(e, '/alternatives')}
                      {...warmProps('/alternatives')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Free Alternatives
                    </a>
                  </li>
                  <li>
                    <a
                      href="/compare"
                      onClick={(e) => go(e, '/compare')}
                      {...warmProps('/compare')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Comparisons
                    </a>
                  </li>
                  <li>
                    <a
                      href="/stacks"
                      onClick={(e) => go(e, '/stacks')}
                      {...warmProps('/stacks')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Starter Stacks
                    </a>
                  </li>
                  <li>
                    <a
                      href="/reports/free-tier-state-2026"
                      onClick={(e) => go(e, '/reports/free-tier-state-2026')}
                      {...warmProps('/reports/free-tier-state-2026')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      2026 Free Tier Report
                    </a>
                  </li>
                  <li>
                    <a
                      href="/badge"
                      onClick={(e) => go(e, '/badge')}
                      {...warmProps('/badge')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Embed Badge
                    </a>
                  </li>
                  <li>
                    <a
                      href="/submit"
                      onClick={(e) => go(e, '/submit')}
                      {...warmProps('/submit')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Submit Tool
                    </a>
                  </li>
                  <li>
                    <a
                      href="/for-providers"
                      onClick={(e) => go(e, '/for-providers')}
                      {...warmProps('/for-providers')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      For Providers
                    </a>
                  </li>
                  <li>
                    <a
                      href="/status"
                      onClick={(e) => go(e, '/status')}
                      {...warmProps('/status')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Status
                    </a>
                  </li>
                  <li>
                    <a
                      href="/about"
                      onClick={(e) => go(e, '/about')}
                      {...warmProps('/about')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Trust Policy
                    </a>
                  </li>
                  <li>
                    <a
                      href="/methodology"
                      onClick={(e) => go(e, '/methodology')}
                      {...warmProps('/methodology')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Methodology
                    </a>
                  </li>
                  <li>
                    <a
                      href="/contact"
                      onClick={(e) => go(e, '/contact')}
                      {...warmProps('/contact')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Contact
                    </a>
                  </li>
                  <li>
                    <a
                      href="/design-system"
                      onClick={(e) => go(e, '/design-system')}
                      {...warmProps('/design-system')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Design System
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/aniketkolse/FreeStack"
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="footer-github-link"
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      GitHub Repository
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://glama.ai/mcp/connectors/com.thefreestack/catalog-search"
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="footer-glama-link"
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Glama MCP Connector
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-[var(--font-wallop)] font-bold text-[13.5px] sm:text-[16px] leading-[1.2] text-midnight-mouth mb-1.5 sm:mb-2">
                  Legal &amp; Privacy
                </p>
                <ul className="flex flex-col gap-0 sm:gap-0.5">
                  <li>
                    <a
                      href="/privacy"
                      onClick={(e) => go(e, '/privacy')}
                      {...warmProps('/privacy')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Privacy Policy
                    </a>
                  </li>
                  <li>
                    <a
                      href="/privacy-requests"
                      onClick={(e) => go(e, '/privacy-requests')}
                      {...warmProps('/privacy-requests')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Privacy Requests
                    </a>
                  </li>
                  <li>
                    <a
                      href="/terms"
                      onClick={(e) => go(e, '/terms')}
                      {...warmProps('/terms')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Terms of Service
                    </a>
                  </li>
                  <li>
                    <a
                      href="/privacy-requests"
                      onClick={(e) => go(e, '/privacy-requests')}
                      {...warmProps('/privacy-requests')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      Grievance &amp; Privacy Contact
                    </a>
                  </li>
                  <li>
                    <a
                      href="/privacy-requests"
                      onClick={(e) => go(e, '/privacy-requests')}
                      {...warmProps('/privacy-requests')}
                      className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                    >
                      US Do Not Sell / Share
                    </a>
                  </li>
                  <li>
                    {onOpenReport ? (
                      <button
                        type="button"
                        data-testid="footer-report-issue-btn"
                        onClick={onOpenReport}
                        className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4 cursor-pointer"
                      >
                        Report Issue / Feedback
                      </button>
                    ) : (
                      <a
                        href="mailto:support@thefreestack.com?subject=%5BWebsite%20Feedback%5D%20FreeStack"
                        className="inline-flex items-center min-h-[26px] sm:min-h-[30px] py-0.5 font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] text-midnight-mouth/90 hover:text-midnight-mouth hover:underline underline-offset-4"
                      >
                        Report Issue / Feedback
                      </a>
                    )}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Contact — semantic, labeled, plain-text contact details so search
              engines and AI crawlers reading the server HTML (without
              JavaScript) can reach the team. Rendered from CONTACT_CHANNELS. */}
          <div className="pt-4 sm:pt-5 border-t border-midnight-mouth/10">
            <p className="font-[var(--font-wallop)] font-bold text-[13.5px] sm:text-[16px] leading-[1.2] text-midnight-mouth mb-1.5 sm:mb-2">
              Contact
            </p>
            <address className="not-italic">
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 font-[var(--font-inter)] text-[12px] sm:text-[12.5px] leading-[1.6] sm:leading-[1.65] text-ink/80">
                {CONTACT_CHANNELS.map((channel) => (
                  <li key={channel.label} className="break-words">
                    <span className="font-semibold text-midnight-mouth">{channel.label}:</span>{' '}
                    <a
                      href={channel.href}
                      {...(channel.external
                        ? { target: '_blank', rel: 'noopener noreferrer' }
                        : {})}
                      className="underline underline-offset-2 hover:opacity-80"
                    >
                      {channel.text}
                    </a>
                  </li>
                ))}
              </ul>
            </address>
          </div>

          {/* Standard Website Bottom Legal Bar */}
          <div className="pt-4 sm:pt-5 border-t border-midnight-mouth/10 flex flex-col gap-2 sm:gap-2.5 text-[11px] sm:text-[12px] font-[var(--font-inter)] text-ink/75">
            <p className="leading-[1.45] sm:leading-[1.5]">
              <strong>Disclaimer &amp; Trademarks:</strong> FreeStack is an independent informational directory and is not affiliated with or endorsed by listed providers. All third-party company names, product names, and logos are trademarks of their respective owners, used strictly for nominative identification and excluded from FreeStack&apos;s AGPL-3.0 license (brand owners may request logo updates or removal via our{' '}
              <a
                href="/terms"
                onClick={(e) => go(e, '/terms')}
                {...warmProps('/terms')}
                className="font-semibold text-midnight-mouth underline underline-offset-2 hover:opacity-80"
              >
                Trademark &amp; Logo Policy
              </a>
              ). Free quotas, pricing, and card requirements can change at any time—always verify on the provider&apos;s official documentation before use.
            </p>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3">
              <p>
                FreeStack (AGPL-3.0 License for original code &amp; metadata; third-party logos excluded). Designed for India DPDP, US State Privacy Laws, and EU/UK GDPR.
              </p>
              <div className="flex flex-wrap items-center gap-x-3.5 sm:gap-x-4 gap-y-1 font-[var(--font-wallop)] font-semibold text-[11.5px] sm:text-[12.5px] text-midnight-mouth">
                <a
                  href="mailto:legal@thefreestack.com?subject=%5BTakedown%20%2F%20Complaint%5D%20FreeStack"
                  className="inline-flex items-center min-h-[26px] sm:min-h-[28px] hover:underline underline-offset-4"
                >
                  Takedowns &amp; Legal: legal@thefreestack.com
                </a>
                <a
                  href="/privacy"
                  onClick={(e) => go(e, '/privacy')}
                  {...warmProps('/privacy')}
                  className="inline-flex items-center min-h-[26px] sm:min-h-[28px] hover:underline underline-offset-4"
                >
                  Privacy Policy
                </a>
                <a
                  href="/privacy-requests"
                  onClick={(e) => go(e, '/privacy-requests')}
                  {...warmProps('/privacy-requests')}
                  className="inline-flex items-center min-h-[26px] sm:min-h-[28px] hover:underline underline-offset-4"
                >
                  Privacy Requests
                </a>
                <a
                  href="/terms"
                  onClick={(e) => go(e, '/terms')}
                  {...warmProps('/terms')}
                  className="inline-flex items-center min-h-[26px] sm:min-h-[28px] hover:underline underline-offset-4"
                >
                  Terms of Service
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
