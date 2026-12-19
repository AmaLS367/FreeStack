export type FunnelEventName =
  | 'search_submit'
  | 'search_empty'
  | 'hub_click'
  | 'category_to_offer'
  | 'outbound_click'
  | 'github_click';

const SESSION_KEY = 'fs_funnel_counts';
const memoryCounts: Partial<Record<FunnelEventName, number>> = {};

function isPrivacyOptOut(): boolean {
  if (typeof navigator === 'undefined') return true;
  if (navigator.doNotTrack === '1') return true;
  const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
  return gpc === true;
}

/**
 * Privacy-free, cookieless session counter helper.
 * Never reads/writes cookies, never sends network requests, never stores PII or
 * user queries — only aggregate event names in memory/sessionStorage.
 */
export function trackFunnelEvent(name: FunnelEventName): void {
  if (typeof window === 'undefined' || isPrivacyOptOut()) return;

  memoryCounts[name] = (memoryCounts[name] ?? 0) + 1;

  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Record<FunnelEventName, number>>) : {};
    parsed[name] = (parsed[name] ?? 0) + 1;
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(parsed));
  } catch {
    // Storage blocked or unavailable — fail silently.
  }
}

export function getSessionFunnelCounts(): Readonly<Partial<Record<FunnelEventName, number>>> {
  try {
    if (typeof window !== 'undefined') {
      const raw = window.sessionStorage.getItem(SESSION_KEY);
      if (raw) return JSON.parse(raw) as Partial<Record<FunnelEventName, number>>;
    }
  } catch {
    // Fall back to in-memory counts.
  }
  return { ...memoryCounts };
}
