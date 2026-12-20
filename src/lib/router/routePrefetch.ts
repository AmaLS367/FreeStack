import {
  isSaveDataEnabled,
  prefetchOfferDetail,
  prefetchOffersQuery,
} from '../data/resources';
import { LIST_PAGE_SIZE, parseCategoryPagePath } from '../data/pagination';
import { getSeoCollectionBySlug } from '../seo/collections';

export interface PrefetchPlan {
  routeKey:
    | 'explore'
    | 'collections'
    | 'collection-detail'
    | 'alternatives'
    | 'compare'
    | 'stacks'
    | 'state-report'
    | 'categories'
    | 'category'
    | 'offer'
    | 'learning'
    | 'students'
    | 'saved'
    | 'about'
    | 'contact'
    | 'methodology'
    | 'changelog'
    | 'badge'
    | 'submit'
    | 'design-system'
    | 'legal'
    | null;
  offersQuery?: string;
  offerSlug?: string;
}

const DEFAULT_PAGE_SIZE = 24;

export function resolvePrefetchPlan(rawPath: string): PrefetchPlan {
  const clean = (rawPath || '/').trim();
  const [pathnamePart, searchPart = ''] = clean.split('?');
  const pathname = pathnamePart.replace(/\/+$/, '') || '/';

  if (pathname === '/explore' || pathname === '/search') {
    const queryPrefix = searchPart ? `${searchPart}&` : '';
    return {
      routeKey: 'explore',
      offersQuery: `${queryPrefix}limit=${DEFAULT_PAGE_SIZE}&offset=0&facets=1`,
    };
  }

  if (pathname === '/collections') {
    return { routeKey: 'collections' };
  }

  if (pathname === '/alternatives' || pathname.startsWith('/alternatives/')) {
    return { routeKey: 'alternatives' };
  }

  if (pathname === '/compare' || pathname.startsWith('/compare/')) {
    return { routeKey: 'compare' };
  }

  if (pathname === '/stacks' || pathname.startsWith('/stacks/')) {
    return { routeKey: 'stacks' };
  }

  if (pathname === '/reports/free-tier-state-2026') {
    return { routeKey: 'state-report' };
  }

  if (pathname.startsWith('/collections/')) {
    const slug = pathname.slice('/collections/'.length);
    const col = getSeoCollectionBySlug(slug);
    if (col) {
      return {
        routeKey: 'collection-detail',
        offersQuery: `${col.apiQueryString}&limit=${DEFAULT_PAGE_SIZE}&offset=0&facets=1`,
      };
    }
    return { routeKey: 'collection-detail' };
  }

  if (pathname === '/categories') {
    return { routeKey: 'categories' };
  }

  if (pathname.startsWith('/category/')) {
    const location = parseCategoryPagePath(pathname);
    if (location) {
      if (location.page <= 1) {
        return {
          routeKey: 'category',
          offersQuery: `category=${encodeURIComponent(location.slug)}&sort=relevance&limit=${DEFAULT_PAGE_SIZE}&offset=0&facets=1`,
        };
      }
      const offset = (location.page - 1) * LIST_PAGE_SIZE;
      return {
        routeKey: 'category',
        offersQuery: `category=${encodeURIComponent(location.slug)}&sort=relevance&limit=${LIST_PAGE_SIZE}&offset=${offset}&facets=1`,
      };
    }
    return { routeKey: 'category' };
  }

  if (pathname.startsWith('/offer/')) {
    const slug = pathname.slice('/offer/'.length);
    if (slug && !slug.includes('/')) {
      return {
        routeKey: 'offer',
        offerSlug: decodeURIComponent(slug),
      };
    }
    return { routeKey: 'offer' };
  }

  if (pathname === '/learning') {
    return {
      routeKey: 'learning',
      offersQuery: `learningOnly=1&limit=${DEFAULT_PAGE_SIZE}&offset=0&facets=1`,
    };
  }

  if (pathname === '/students') {
    return {
      routeKey: 'students',
      offersQuery: `category=student-benefits&limit=${DEFAULT_PAGE_SIZE}&offset=0&facets=1`,
    };
  }

  if (pathname === '/saved') {
    return { routeKey: 'saved' };
  }

  if (pathname === '/about') {
    return { routeKey: 'about' };
  }

  if (pathname === '/contact') {
    return { routeKey: 'contact' };
  }

  if (pathname === '/methodology') {
    return { routeKey: 'methodology' };
  }

  if (pathname === '/changelog') {
    return { routeKey: 'changelog' };
  }

  if (pathname === '/badge') {
    return { routeKey: 'badge' };
  }

  if (pathname === '/submit') {
    return { routeKey: 'submit' };
  }

  if (pathname === '/design-system') {
    return { routeKey: 'design-system' };
  }

  if (pathname === '/privacy' || pathname === '/privacy-requests' || pathname === '/terms') {
    return { routeKey: 'legal' };
  }

  return { routeKey: null };
}

const warmedChunks = new Set<string>();

export function prefetchRouteChunk(routeKey: PrefetchPlan['routeKey']): void {
  if (!routeKey || warmedChunks.has(routeKey)) return;
  warmedChunks.add(routeKey);

  switch (routeKey) {
    case 'explore':
      void import('../../pages/ExplorePage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'collections':
      void import('../../pages/CollectionsIndexPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'collection-detail':
      void import('../../pages/CollectionDetailPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'alternatives':
      void import('../../pages/AlternativesPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'compare':
      void import('../../pages/ComparePage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'stacks':
      void import('../../pages/StacksPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'state-report':
      void import('../../pages/StateReportPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'categories':
      void import('../../pages/CategoriesPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'category':
      void import('../../pages/CategoryDetailPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'offer':
      void import('../../pages/OfferDetailPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'learning':
      void import('../../pages/LearningPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'students':
      void import('../../pages/StudentsPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'saved':
      void import('../../pages/SavedOffersPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'about':
      void import('../../pages/AboutPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'contact':
      void import('../../pages/ContactPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'methodology':
      void import('../../pages/MethodologyPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'changelog':
      void import('../../pages/ChangelogPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'badge':
      void import('../../pages/BadgePage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'submit':
      void import('../../pages/SubmitPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'design-system':
      void import('../../pages/DesignSystemPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
    case 'legal':
      void import('../../pages/LegalCenterPage').catch(() => {
        warmedChunks.delete(routeKey);
      });
      break;
  }
}

const recentPrefetchTimestamps = new Map<string, number>();
const PREFETCH_DEDUPE_MS = 5000;

function runWhenIdle(task: () => void): void {
  if (typeof window === 'undefined') {
    task();
    return;
  }
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(task, { timeout: 600 });
  } else {
    window.setTimeout(task, 0);
  }
}

export function prefetchRouteWithData(path: string): void {
  if (isSaveDataEnabled()) return;

  const key = (path || '/').trim();
  const now = Date.now();
  const last = recentPrefetchTimestamps.get(key) ?? 0;
  if (now - last < PREFETCH_DEDUPE_MS) return;
  recentPrefetchTimestamps.set(key, now);

  const plan = resolvePrefetchPlan(key);
  // Start loading the route JS chunk immediately so clicks never stall behind idle timers.
  if (plan.routeKey) {
    prefetchRouteChunk(plan.routeKey);
  }

  if (plan.offersQuery || plan.offerSlug) {
    runWhenIdle(() => {
      if (plan.offersQuery) {
        prefetchOffersQuery(plan.offersQuery);
      }
      if (plan.offerSlug) {
        prefetchOfferDetail(plan.offerSlug);
      }
    });
  }
}
