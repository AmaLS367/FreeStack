import React, { useEffect, useMemo, useState } from 'react';
import { Home } from 'lucide-react';
import { CATEGORIES, getCategoryCounts } from '../lib/data/resources';
import type { NavigateOptions } from '../lib/router/useRouter';
import { CategoryTile } from '../components/categories/CategoryTile';
import { SearchBar } from '../components/search/SearchBar';

interface CategoriesPageProps {
  searchParams?: URLSearchParams;
  onNavigate: (path: string, options?: NavigateOptions) => void;
}

// Desktop (≥1024px) tile order for the categories grid — requested swaps vs
// data order: Databases ↔ Frontend & Design, Student Benefits ↔ Security &
// Networking, Developer Tools ↔ Learning. Mobile/tablet keep data order.
const PC_CATEGORY_ORDER = [
  'ai-ml',
  'mcp',
  'apis-integrations',
  'databases-backend',
  'cloud-hosting',
  'design-creative',
  'learning',
  'developer-tools',
  'security-networking',
  'student-benefits',
  'productivity-collaboration',
] as const;

const pcRank = new Map<string, number>(PC_CATEGORY_ORDER.map((slug, i) => [slug, i]));

// Mobile (<1024px) tile order — requested sequential swaps vs data order:
// APIs↔Frontend, Student Benefits↔Productivity, Developer Tools↔Learning,
// then Productivity↔Learning (applied in that sequence).
const MOBILE_CATEGORY_ORDER = [
  'ai-ml',
  'mcp',
  'design-creative',
  'apis-integrations',
  'cloud-hosting',
  'databases-backend',
  'productivity-collaboration',
  'developer-tools',
  'learning',
  'security-networking',
  'student-benefits',
] as const;

const mobileRank = new Map<string, number>(MOBILE_CATEGORY_ORDER.map((slug, i) => [slug, i]));

export function CategoriesPage({ searchParams, onNavigate }: CategoriesPageProps) {
  const counts = getCategoryCounts();
  const [isPcLayout, setIsPcLayout] = useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );
  const [query, setQuery] = useState<string>(searchParams?.get('q') || '');

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsPcLayout(e.matches);
    setIsPcLayout(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    setQuery(searchParams?.get('q') || '');
  }, [searchParams]);

  const syncCategoriesUrl = (nextQuery: string) => {
    const trimmed = nextQuery.trim();
    onNavigate(trimmed ? `/categories?q=${encodeURIComponent(trimmed)}` : '/categories', {
      replace: true,
      scrollTop: false,
    });
  };

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = !q
      ? CATEGORIES
      : CATEGORIES.filter(
          (cat) =>
            cat.name.toLowerCase().includes(q) ||
            cat.shortName.toLowerCase().includes(q) ||
            cat.description.toLowerCase().includes(q) ||
            cat.subcategories.some((s) => s.name.toLowerCase().includes(q))
        );
    const rank = isPcLayout ? pcRank : mobileRank;
    return [...base].sort((a, b) => (rank.get(a.slug) ?? 99) - (rank.get(b.slug) ?? 99));
  }, [query, isPcLayout]);

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-3 sm:gap-7">
      <section className="bg-bubblegum-pink rounded-[16px] sm:rounded-[26px] p-3 sm:p-7 md:p-8 text-center flex flex-col items-center gap-1.5 sm:gap-3">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[11.5px] sm:text-[13px] rounded-full px-2.5 sm:px-3.5 py-1 sm:py-1.5 min-h-[28px] sm:min-h-[32px] inline-flex items-center gap-1.5 spring-pill"
        >
          <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
          <span>Home</span>
        </a>
        <h1 className="font-[var(--font-wallop)] font-extrabold text-[20px] sm:text-[36px] lg:text-[44px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
          All categories
        </h1>
        <p className="font-[var(--font-inter)] text-[12px] sm:text-[15px] leading-[1.38] sm:leading-[1.45] text-ink max-w-xl line-clamp-2 sm:line-clamp-none">
          Browse {CATEGORIES.length} structured resource categories covering AI Models, MCP servers, APIs, Frontend &amp; Design Tools, Cloud Hosting, Databases, Dev Tools, Learning, and Student Benefits.
        </p>
        <div className="w-full pt-0.5 sm:pt-1">
          <SearchBar
            inputId="categories-search-input"
            initialQuery={query}
            onChangeQuery={(nextQ) => {
              setQuery(nextQ);
              syncCategoriesUrl(nextQ);
            }}
            onSubmitQuery={(nextQ) => {
              setQuery(nextQ);
              syncCategoriesUrl(nextQ);
            }}
            placeholder="Search categories or subcategories (e.g., AI Models, MCP, Frontend, Cloud)..."
            label="Search categories"
            showSuggestions={true}
            suggestions={['AI Models', 'MCP', 'APIs', 'Frontend & Design', 'PostgreSQL', 'Students']}
          />
        </div>
      </section>

      {filteredCategories.length === 0 ? (
        <div className="bg-daylight rounded-[16px] sm:rounded-[20px] p-5 sm:p-7 text-center flex flex-col items-center gap-2.5 sm:gap-3">
          <p className="font-[var(--font-inter)] text-[13px] sm:text-[14px] text-ink/80">
            No categories matched &ldquo;{query}&rdquo;. Try searching all resources directly.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setQuery('')}
              className="bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2 cursor-pointer"
            >
              Show all categories
            </button>
            <button
              type="button"
              onClick={() => onNavigate(`/explore?q=${encodeURIComponent(query.trim())}`)}
              className="bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[13.5px] rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2 cursor-pointer"
            >
              Search &ldquo;{query.trim()}&rdquo; in Explore
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4">
          {filteredCategories.map((category, idx) => (
            <CategoryTile
              key={category.slug}
              category={category}
              count={counts[category.slug] ?? 0}
              onNavigate={onNavigate}
              showWave={idx % 3 === 0}
              detailed
              className={
                filteredCategories.length % 2 === 1 && idx === filteredCategories.length - 1
                  ? 'col-span-2 sm:col-span-1'
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
