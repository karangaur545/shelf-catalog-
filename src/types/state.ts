/**
 * One fetch-state shape for every async view (list, detail, explore).
 * A discriminated union, so `data` exists only when status is "success"
 * and `error` only when status is "error"; impossible states can't be built.
 */
export type FetchState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'empty' }
  | { status: 'error'; error: string };

export type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'rating-desc' | 'rating-asc';

/** State of the catalog list, read from and written to the URL. */
export interface CatalogQuery {
  q: string; // default ""
  category: string; // default "" (all)
  sort: SortOption; // default "relevance"
  page: number; // default 1, 1-based
}
