/**
 * Shared title builders — single source for SSR <title> (htmlMeta.ts) and
 * client-side document.title (App.tsx) so the two never diverge.
 */
export function clampText(input: string, maxLen: number): string {
  const clean = input.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const base = lastSpace > Math.floor(maxLen * 0.6) ? sliced.slice(0, lastSpace) : sliced;
  return `${base.replace(/[.,;:\-–—]+$/, '').trimEnd()}…`;
}

export function buildClampedTitle(prefix: string, suffix: string, maxLen = 60): string {
  const full = `${prefix}${suffix}`;
  if (full.length <= maxLen) return full;
  const available = Math.max(12, maxLen - suffix.length);
  return `${clampText(prefix, available)}${suffix}`;
}

/**
 * Builds an offer title in <= 60 chars without ever cutting mid-phrase.
 * Order: full name + richest fitting suffix, full name alone, name without a
 * trailing parenthetical + suffix, that base alone, then the untouched name.
 * Never appends "Free Limits" to a name that already says "Free".
 */
export function buildOfferTitle(name: string): string {
  const clean = name.replace(/\s+/g, ' ').trim();
  const alreadyFree = /\bFree\b/i.test(clean);
  const suffixes = alreadyFree
    ? [' — Limits & Card Rules | FreeStack', ' — Limits | FreeStack', ' | FreeStack']
    : [
        ' — Free Limits & Card Rules | FreeStack',
        ' — Free Tier Limits | FreeStack',
        ' — Free Limits | FreeStack',
        ' | FreeStack',
      ];
  const shortest = suffixes[suffixes.length - 1];

  if (clean.length + shortest.length <= 60) {
    for (const suffix of suffixes) {
      if (clean.length + suffix.length <= 60) return `${clean}${suffix}`;
    }
  }
  if (clean.length <= 60) return clean;

  const parenIdx = clean.indexOf(' (');
  if (parenIdx >= 3) {
    const prefix = clean.slice(0, parenIdx).trim();
    const closing = clean.lastIndexOf(')');
    const inner = closing > parenIdx ? clean.slice(parenIdx + 2, closing) : '';
    const words = inner.split(/\s+/).filter(Boolean);
    // Keep the tail of the parenthetical: it usually carries the distinguishing
    // detail (e.g. "S3 Object Storage" vs "S3 Cloud Storage") that a bare prefix
    // would drop, producing duplicate titles for distinct offers.
    for (let keep = Math.min(3, words.length); keep > 0; keep--) {
      const base = `${prefix} (${words.slice(-keep).join(' ')})`;
      for (const suffix of suffixes) {
        if (base.length + suffix.length <= 60) return `${base}${suffix}`;
      }
    }
    for (const suffix of suffixes) {
      if (prefix.length + suffix.length <= 60) return `${prefix}${suffix}`;
    }
    if (prefix.length <= 60) return prefix;
  }

  return clean;
}

export function buildCategoryTitle(categoryName: string, page: number): string {
  const categorySuffix =
    categoryName.length <= 16
      ? ' — Free Developer Tools | FreeStack'
      : ' — Free Tools | FreeStack';
  return page <= 1
    ? buildClampedTitle(categoryName, categorySuffix, 60)
    : buildClampedTitle(`${categoryName} — Page ${page}`, ' of Free Tools | FreeStack', 60);
}
