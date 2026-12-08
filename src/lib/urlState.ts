import type { CatalogQuery, SortOption } from '../types/state';

export const PAGE_SIZE = 12;

export const DEFAULT_QUERY: CatalogQuery = { q: '', category: '', sort: 'relevance', page: 1 };

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating-desc', label: 'Rating: high to low' },
  { value: 'rating-asc', label: 'Rating: low to high' },
];

const SORT_VALUES = new Set<string>(SORT_OPTIONS.map((o) => o.value));

/** Parse URL params into a valid query. Bad values fall back to defaults. */
export function parseCatalogQuery(params: URLSearchParams): CatalogQuery {
  const sort = params.get('sort') ?? '';
  const page = Number.parseInt(params.get('page') ?? '', 10);
  return {
    q: (params.get('q') ?? '').trim(),
    category: params.get('category') ?? '',
    sort: SORT_VALUES.has(sort) ? (sort as SortOption) : DEFAULT_QUERY.sort,
    page: Number.isFinite(page) && page > 0 ? page : DEFAULT_QUERY.page,
  };
}

/** Build URL params; default values are left out to keep URLs short. */
export function toSearchParams(query: CatalogQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.category) params.set('category', query.category);
  if (query.sort !== DEFAULT_QUERY.sort) params.set('sort', query.sort);
  if (query.page !== DEFAULT_QUERY.page) params.set('page', String(query.page));
  return params;
}

/** "price-asc" -> { sortBy: "price", order: "asc" } for the API. */
export function sortToApi(sort: SortOption): { sortBy: string; order: 'asc' | 'desc' } | null {
  if (sort === 'relevance') return null;
  const [sortBy, order] = sort.split('-') as [string, 'asc' | 'desc'];
  return { sortBy, order };
}
