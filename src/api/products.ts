import type { ApiCategory, ApiProduct, ApiProductListResponse } from '../types/api';
import type { CategoryVM, ProductCardVM, ProductDetailVM, ProductListVM } from '../types/viewModels';
import type { CatalogQuery } from '../types/state';
import { toCategoryVM, toProductCardVM, toProductDetailVM } from '../lib/mappers';
import { PAGE_SIZE, sortToApi, toSearchParams } from '../lib/urlState';
import { ApiError, buildUrl, getJson } from './client';

/** Only the fields a card needs: smaller responses for list pages. */
const CARD_FIELDS = 'id,title,price,discountPercentage,rating,stock,thumbnail,category';

/** Cache key for a list query; shared by the SSR loader and the client hook. */
export function listKey(query: CatalogQuery): string {
  return `list:${toSearchParams(query).toString()}`;
}

function toListVM(items: ProductCardVM[], total: number, page: number): ProductListVM {
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/**
 * Catalog list. Picks the endpoint from the query:
 * - q + category: DummyJSON can't do both, so we fetch every search match
 *   (limit=0, sorted by the API), filter by category here, then paginate here.
 *   Search results are small (at most a few dozen), so this stays cheap.
 * - q only:        /products/search
 * - category only: /products/category/{slug}
 * - neither:       /products
 * All three endpoints support sortBy/order and limit/skip (checked by hand).
 */
export async function fetchProductList(query: CatalogQuery, signal?: AbortSignal): Promise<ProductListVM> {
  const sort = sortToApi(query.sort) ?? {};
  const skip = (query.page - 1) * PAGE_SIZE;

  if (query.q && query.category) {
    const url = buildUrl('/products/search', { q: query.q, limit: 0, select: CARD_FIELDS, ...sort });
    const res = await getJson<ApiProductListResponse>(url, signal);
    const matches = res.products.filter((p) => p.category === query.category);
    const pageItems = matches.slice(skip, skip + PAGE_SIZE).map(toProductCardVM);
    return toListVM(pageItems, matches.length, query.page);
  }

  const path = query.q
    ? '/products/search'
    : query.category
      ? `/products/category/${encodeURIComponent(query.category)}`
      : '/products';

  const url = buildUrl(path, {
    q: query.q || undefined,
    limit: PAGE_SIZE,
    skip,
    select: CARD_FIELDS,
    ...sort,
  });
  const res = await getJson<ApiProductListResponse>(url, signal);
  return toListVM(res.products.map(toProductCardVM), res.total, query.page);
}

/** Raw page for infinite scroll on /explore. */
export async function fetchProductsPage(
  skip: number,
  limit: number,
  signal?: AbortSignal,
): Promise<{ items: ProductCardVM[]; total: number }> {
  const url = buildUrl('/products', { limit, skip, select: CARD_FIELDS });
  const res = await getJson<ApiProductListResponse>(url, signal);
  return { items: res.products.map(toProductCardVM), total: res.total };
}

export async function fetchCategories(signal?: AbortSignal): Promise<CategoryVM[]> {
  const res = await getJson<ApiCategory[]>(buildUrl('/products/categories'), signal);
  return res.map(toCategoryVM);
}

/** Returns null when the product does not exist (404), so the UI can show "not found". */
export async function fetchProduct(id: string, signal?: AbortSignal): Promise<ProductDetailVM | null> {
  if (!/^\d+$/.test(id)) return null;
  try {
    const res = await getJson<ApiProduct>(buildUrl(`/products/${id}`), signal);
    return toProductDetailVM(res);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}
