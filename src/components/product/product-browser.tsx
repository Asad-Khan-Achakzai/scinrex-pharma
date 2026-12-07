'use client';

import { Search, SearchX, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useSyncExternalStore } from 'react';

import { Reveal } from '@/components/motion/reveal';
import { Button } from '@/components/ui/button';
import { FilterChip } from '@/components/ui/chip';
import type { ProductCardData } from '@/lib/content/card-data';
import { cn } from '@/lib/utils/cn';

import { ProductCard } from './product-card';

type BrowserCategory = { id: string; slug: string; name: string };
type SortKey = 'default' | 'name' | 'newest';

type ProductBrowserProps = {
  /** Products in their default display order. */
  products: ProductCardData[];
  /** Category filter chips. Pass an empty list on a category page, where the scope is fixed. */
  categories: BrowserCategory[];
  headingAs?: 'h2' | 'h3';
};

/* ---------- Filter state lives in the address bar, so a filtered view can be shared ---------- */

const FILTERS_EVENT = 'catalogue:filters';

function subscribeToAddress(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(FILTERS_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(FILTERS_EVENT, onChange);
  };
}

/** The current query string. Empty on the server, so the static page lists every product. */
function useQueryString(): string {
  return useSyncExternalStore(
    subscribeToAddress,
    () => window.location.search,
    () => '',
  );
}

function writeFilters(next: { q: string; category: string; sort: SortKey }) {
  const params = new URLSearchParams(window.location.search);
  const set = (key: string, value: string) => (value ? params.set(key, value) : params.delete(key));
  set('q', next.q);
  set('category', next.category);
  set('sort', next.sort === 'default' ? '' : next.sort);
  const query = params.toString();
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
  window.dispatchEvent(new Event(FILTERS_EVENT));
}

function normalise(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .trim();
}

/**
 * Catalogue browser: search, category filter and sort over a small
 * build-time index, entirely in the browser (plan Section 6).
 *
 * Every product is in the server-rendered HTML; filtering only hides items
 * after the page has loaded.
 */
export function ProductBrowser({ products, categories, headingAs = 'h2' }: ProductBrowserProps) {
  const searchId = useId();
  const sortId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);

  const queryString = useQueryString();
  const filters = useMemo(() => {
    const params = new URLSearchParams(queryString);
    const sortParam = params.get('sort');
    const categoryParam = params.get('category') ?? '';
    return {
      q: params.get('q') ?? '',
      category: categories.some((category) => category.slug === categoryParam) ? categoryParam : '',
      sort: (sortParam === 'name' || sortParam === 'newest' ? sortParam : 'default') as SortKey,
    };
  }, [queryString, categories]);

  const hasDates = products.some((product) => product.launchDate);
  const sort: SortKey = filters.sort === 'newest' && !hasDates ? 'default' : filters.sort;

  // Search covers name, generic line, ingredient names and category.
  const index = useMemo(
    () =>
      products.map((product) => ({
        product,
        text: normalise(
          [product.name, product.genericName, product.categoryName, ...product.ingredients].filter(Boolean).join(' '),
        ),
      })),
    [products],
  );

  const results = useMemo(() => {
    const terms = normalise(filters.q).split(' ').filter(Boolean);
    const categoryId = categories.find((category) => category.slug === filters.category)?.id;
    const matched = index
      .filter(({ product, text }) => {
        if (categoryId && product.categoryId !== categoryId) return false;
        return terms.every((term) => text.includes(term));
      })
      .map(({ product }) => product);

    if (sort === 'name') return [...matched].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'newest') {
      return [...matched].sort((a, b) => (b.launchDate ?? '').localeCompare(a.launchDate ?? ''));
    }
    return matched;
  }, [index, categories, filters.q, filters.category, sort]);

  const filtered = Boolean(filters.q || filters.category);
  const signature = `${filters.q}|${filters.category}|${sort}`;

  // A short opacity fade when the result set changes. No reflow animation.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gridRef.current?.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
  }, [signature]);

  // The header search icon links to "#search": move focus into the search field.
  useEffect(() => {
    const focusIfRequested = () => {
      if (window.location.hash === '#search') inputRef.current?.focus();
    };
    focusIfRequested();
    window.addEventListener('hashchange', focusIfRequested);
    return () => window.removeEventListener('hashchange', focusIfRequested);
  }, []);

  const update = (patch: Partial<typeof filters>) => writeFilters({ ...filters, sort, ...patch });
  const reset = () => {
    writeFilters({ q: '', category: '', sort });
    inputRef.current?.focus();
  };

  const countLabel = `${results.length} ${results.length === 1 ? 'product' : 'products'}`;

  return (
    <div>
      {/* ---------- Controls ---------- */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <form
          id="search"
          role="search"
          className="w-full scroll-mt-(--scroll-offset) lg:max-w-md"
          onSubmit={(event) => event.preventDefault()}
        >
          <label htmlFor={searchId} className="mb-1.5 block text-sm font-semibold text-primary">
            Search products
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-secondary"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id={searchId}
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Product, ingredient or category"
              value={filters.q}
              onChange={(event) => update({ q: event.target.value })}
              className={cn(
                'block h-12 w-full appearance-none rounded-md border border-control bg-surface ps-11 pe-12 text-base text-primary',
                'placeholder:text-muted transition-colors duration-instant hover:border-control-hover',
                'focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-offset-0',
                '[&::-webkit-search-cancel-button]:hidden',
              )}
            />
            {filters.q ? (
              <button
                type="button"
                className="absolute end-0.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-md text-secondary hover:text-primary"
                aria-label="Clear search"
                onClick={() => {
                  update({ q: '' });
                  inputRef.current?.focus();
                }}
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </form>

        <div className="flex w-full flex-col gap-1.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3 lg:shrink-0">
          <label htmlFor={sortId} className="text-sm font-semibold text-primary">
            Sort by
          </label>
          <select
            id={sortId}
            value={sort}
            onChange={(event) => update({ sort: event.target.value as SortKey })}
            className="h-12 w-full min-w-0 rounded-md border border-control bg-surface px-3 text-base text-primary transition-colors duration-instant hover:border-control-hover focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-offset-0 sm:w-44"
          >
            <option value="default">Default order</option>
            <option value="name">Name (A to Z)</option>
            {hasDates ? <option value="newest">Newest</option> : null}
          </select>
        </div>
      </div>

      {categories.length > 0 ? (
        <div
          role="group"
          aria-label="Filter by category"
          className="scrollbar-none -mx-(--gutter) mt-5 flex gap-2 overflow-x-auto px-(--gutter) py-1 md:mx-0 md:flex-wrap md:px-0"
        >
          <FilterChip selected={filters.category === ''} onClick={() => update({ category: '' })}>
            All
          </FilterChip>
          {categories.map((category) => (
            <FilterChip
              key={category.id}
              selected={filters.category === category.slug}
              onClick={() => update({ category: filters.category === category.slug ? '' : category.slug })}
            >
              {category.name}
            </FilterChip>
          ))}
        </div>
      ) : null}

      {/* Announced to assistive technology whenever the result count changes. */}
      <p role="status" aria-live="polite" aria-atomic="true" className="type-small mt-6 text-secondary">
        {filtered ? `${countLabel} found` : countLabel}
      </p>

      {/* ---------- Results ---------- */}
      {results.length > 0 ? (
        <ul ref={gridRef} className="mt-5 grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {results.map((product, index) => (
            <li key={product.id}>
              <Reveal index={index} card>
                <ProductCard product={product} headingAs={headingAs} />
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 rounded-lg border border-dashed border-strong bg-subtle px-6 py-14 text-center">
          <SearchX className="mx-auto size-9 text-muted" aria-hidden="true" strokeWidth={1.5} />
          <p className="type-h4 mt-4 text-primary">
            {products.length === 0 ? 'No products are listed yet' : 'No products match your search'}
          </p>
          {products.length > 0 ? (
            <>
              <p className="type-small mx-auto mt-2 max-w-sm text-secondary">
                Check the spelling, try a different word, or clear the filters to see every product.
              </p>
              <Button variant="secondary" className="mt-6" onClick={reset}>
                Clear search and filters
              </Button>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
