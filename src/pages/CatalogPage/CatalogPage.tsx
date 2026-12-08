import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchCategories, fetchProductList, listKey } from '../../api/products';
import { useFetch } from '../../hooks/useFetch';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { catalogMeta } from '../../lib/meta';
import { parseCatalogQuery, toSearchParams } from '../../lib/urlState';
import type { CatalogQuery } from '../../types/state';
import type { CategoryVM, ProductListVM } from '../../types/viewModels';
import { GridSkeleton, ProductGrid } from '../../components/ProductGrid/ProductGrid';
import { Pagination } from '../../components/Pagination/Pagination';
import { ErrorState, StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { CatalogToolbar } from './CatalogToolbar';

const isEmptyList = (d: ProductListVM) => d.items.length === 0;
const NO_CATEGORIES: CategoryVM[] = [];

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryString = searchParams.toString();
  // Re-parse only when the URL changes, so `query` keeps a stable identity.
  const query = useMemo(() => parseCatalogQuery(new URLSearchParams(queryString)), [queryString]);

  const { state, retry } = useFetch(listKey(query), (signal) => fetchProductList(query, signal), isEmptyList);
  const categories = useFetch('categories', fetchCategories);

  const meta = catalogMeta(query);
  useDocumentMeta(meta.title, meta.description);

  /** Filters and sort reset to page 1; the URL is the only state. */
  const updateQuery = useCallback(
    (patch: Partial<CatalogQuery>) => setSearchParams(toSearchParams({ ...query, page: 1, ...patch })),
    [query, setSearchParams],
  );

  const hrefFor = useCallback((page: number) => {
    const s = toSearchParams({ ...query, page }).toString();
    return s ? `/?${s}` : '/';
  }, [query]);

  // Scroll to the top when the page number changes (not on first render).
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [query.page]);

  const hasFilters = Boolean(query.q || query.category);
  const categoryList = categories.state.status === 'success' ? categories.state.data : NO_CATEGORIES;

  return (
    <section aria-labelledby="catalog-heading">
      <h1 id="catalog-heading" className="visually-hidden">
        Catalog
      </h1>

      <CatalogToolbar
        query={query}
        categories={categoryList}
        total={state.status === 'success' ? state.data.total : state.status === 'empty' ? 0 : null}
        onChange={updateQuery}
      />

      {state.status === 'loading' && <GridSkeleton />}

      {state.status === 'error' && <ErrorState message={state.error} onRetry={retry} />}

      {state.status === 'empty' && (
        <StatusMessage
          icon="∅"
          title={query.q ? `No results for "${query.q}"` : 'No products found'}
          action={
            hasFilters || query.page > 1 ? (
              <button type="button" className="btn btn-primary" onClick={() => setSearchParams({})}>
                Clear filters
              </button>
            ) : undefined
          }
        >
          {query.page > 1 ? 'This page is past the end of the results.' : 'Try another word or category.'}
        </StatusMessage>
      )}

      {state.status === 'success' && (
        <>
          <ProductGrid products={state.data.items} />
          <Pagination page={query.page} pageCount={state.data.pageCount} hrefFor={hrefFor} />
        </>
      )}
    </section>
  );
}
