import React from 'react';
import { Activity, CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import endpointStatus from '../../data/enrichment/endpoint-status.json';
import siteFacts from '../../data/site-facts.json';
import { TOTAL_OFFERS_COUNT, VERIFIED_OFFERS_COUNT } from '../lib/data/resources';
import { HubBackButton } from '../components/offers/HubLogoTile';

interface StatusPageProps {
  onNavigate: (path: string) => void;
  onBack?: (fallbackPath?: string) => void;
}

interface ProbeEntry {
  slug: string;
  name: string;
  url: string;
  ok: boolean;
  status: number | null;
  latencyMs: number | null;
  checkedAt: string;
  error: string | null;
}

export function StatusPage({ onNavigate, onBack }: StatusPageProps) {
  const needsReviewCount = Math.max(0, TOTAL_OFFERS_COUNT - VERIFIED_OFFERS_COUNT);
  const probes = (endpointStatus.probes ?? []) as ProbeEntry[];
  const hasProbes = Boolean(endpointStatus.enabled) && probes.length > 0;

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-7">
      <section className="bg-sky-blue rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
        <div className="flex flex-col gap-2.5 sm:gap-3.5 max-w-3xl">
          <HubBackButton label="Back" fallbackHref="/" onBack={onBack} onNavigate={onNavigate} />
          <div className="flex items-center gap-2.5">
            <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-midnight-mouth shrink-0" aria-hidden="true" />
            <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
              Free-Tier Verification Status
            </h1>
          </div>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
            Honest catalog verification and optional endpoint probe status. Zero simulated uptime percentages or synthetic latency metrics.
          </p>
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-6 border border-midnight-mouth/8 flex flex-col gap-3">
        <div className="flex items-start gap-2.5">
          <Info className="w-5 h-5 text-midnight-mouth shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] sm:text-[21px] text-midnight-mouth">
              {hasProbes
                ? `Latest allowlisted probe run (${endpointStatus.generatedAt ?? 'unknown'})`
                : 'Automated probes not enabled yet — showing latest catalog verification summary'}
            </h2>
            <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[14px] text-ink/85">
              {hasProbes
                ? 'Only explicitly allowlisted public endpoints are checked when ENABLE_LIVE_PROBES=true.'
                : endpointStatus.note}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-1">
          <div className="bg-paper rounded-[12px] p-3.5 flex flex-col gap-0.5">
            <span className="font-[var(--font-inter)] text-[11.5px] text-ink/70">Catalog verified</span>
            <span className="font-[var(--font-wallop)] font-extrabold text-[22px] text-midnight-mouth tabular-nums inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              {VERIFIED_OFFERS_COUNT.toLocaleString('en-US')}
            </span>
            <span className="font-[var(--font-inter)] text-[11px] text-ink/65">
              of {TOTAL_OFFERS_COUNT.toLocaleString('en-US')} total listings
            </span>
          </div>
          <div className="bg-paper rounded-[12px] p-3.5 flex flex-col gap-0.5">
            <span className="font-[var(--font-inter)] text-[11.5px] text-ink/70">Flagged needs_review</span>
            <span className="font-[var(--font-wallop)] font-extrabold text-[22px] text-midnight-mouth tabular-nums">
              {needsReviewCount.toLocaleString('en-US')}
            </span>
            <span className="font-[var(--font-inter)] text-[11px] text-ink/65">
              Excluded from sitemap &amp; search index
            </span>
          </div>
          <div className="bg-paper rounded-[12px] p-3.5 flex flex-col gap-0.5">
            <span className="font-[var(--font-inter)] text-[11.5px] text-ink/70">Last catalog audit</span>
            <span className="font-[var(--font-wallop)] font-extrabold text-[22px] text-midnight-mouth tabular-nums inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-midnight-mouth" aria-hidden="true" />
              {siteFacts.lastAudited}
            </span>
            <span className="font-[var(--font-inter)] text-[11px] text-ink/65">
              Official HTTPS source check
            </span>
          </div>
        </div>
      </section>

      {hasProbes ? (
        <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-6 border border-midnight-mouth/8 overflow-x-auto">
          <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] sm:text-[21px] text-midnight-mouth mb-3">
            Allowlisted endpoint checks
          </h2>
          <table className="w-full text-left border-collapse font-[var(--font-inter)] text-[12.5px] sm:text-[13px]">
            <thead>
              <tr className="border-b border-midnight-mouth/15 text-midnight-mouth">
                <th className="py-2 pr-3 font-bold">Provider</th>
                <th className="py-2 pr-3 font-bold">Status</th>
                <th className="py-2 pr-3 font-bold">HTTP</th>
                <th className="py-2 pr-3 font-bold">Latency</th>
                <th className="py-2 font-bold">Checked</th>
              </tr>
            </thead>
            <tbody>
              {probes.map((p) => (
                <tr key={p.slug} className="border-b border-midnight-mouth/8">
                  <td className="py-2 pr-3">
                    <a
                      href={`/offer/${p.slug}`}
                      onClick={(e) => go(e, `/offer/${p.slug}`)}
                      className="font-semibold text-midnight-mouth underline underline-offset-2"
                    >
                      {p.name}
                    </a>
                  </td>
                  <td className="py-2 pr-3">{p.ok ? 'Reachable' : p.error ?? 'Error'}</td>
                  <td className="py-2 pr-3 tabular-nums">{p.status ?? '—'}</td>
                  <td className="py-2 pr-3 tabular-nums">{p.latencyMs != null ? `${p.latencyMs} ms` : '—'}</td>
                  <td className="py-2 tabular-nums">{p.checkedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-6 border border-midnight-mouth/8 flex flex-col gap-2.5">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] sm:text-[21px] text-midnight-mouth">
          Providers explicitly excluded from unauthenticated probes
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 font-[var(--font-inter)] text-[12.5px] sm:text-[13px] text-ink/85">
          {endpointStatus.skippedProviders.map((item) => (
            <li key={item.name} className="bg-paper rounded-[12px] p-3">
              <strong className="text-midnight-mouth">{item.name}:</strong> {item.reason}
            </li>
          ))}
        </ul>
        <div className="pt-1 flex flex-wrap gap-3 text-[12.5px] font-[var(--font-wallop)] font-semibold text-midnight-mouth">
          <a href="/reports/free-tier-state-2026" onClick={(e) => go(e, '/reports/free-tier-state-2026')} className="underline underline-offset-4">
            2026 Free Tier Report
          </a>
          <a href="/changelog" onClick={(e) => go(e, '/changelog')} className="underline underline-offset-4">
            Verification Changelog
          </a>
          <a href="/for-providers" onClick={(e) => go(e, '/for-providers')} className="underline underline-offset-4">
            For Providers
          </a>
        </div>
      </section>
    </div>
  );
}
