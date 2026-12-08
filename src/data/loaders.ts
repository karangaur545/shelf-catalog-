import { matchPath } from 'react-router-dom';
import { fetchCategories, fetchProduct, fetchProductList, listKey } from '../api/products';
import { parseCatalogQuery } from '../lib/urlState';
import { catalogMeta, productMeta, simpleMeta, type PageMeta } from '../lib/meta';
import type { InitialData } from './initialData';

export interface RouteData {
  data: InitialData;
  meta: PageMeta;
  status: number;
}

/**
 * Server only: fetch what the requested URL needs before rendering.
 * If the API fails here we still render; the key is left out, so the page
 * renders its loading state and the client fetches (and shows retry on error).
 */
export async function loadRouteData(url: string): Promise<RouteData> {
  const { pathname, searchParams } = new URL(url, 'http://localhost');

  if (pathname === '/') {
    const query = parseCatalogQuery(searchParams);
    const [list, categories] = await Promise.allSettled([fetchProductList(query), fetchCategories()]);
    const data: InitialData = {};
    if (list.status === 'fulfilled') data[listKey(query)] = list.value;
    if (categories.status === 'fulfilled') data.categories = categories.value;
    return { data, meta: catalogMeta(query), status: 200 };
  }

  const productMatch = matchPath('/product/:id', pathname);
  if (productMatch?.params.id) {
    const id = productMatch.params.id;
    try {
      const product = await fetchProduct(id);
      return { data: { [`product:${id}`]: product }, meta: productMeta(product), status: product ? 200 : 404 };
    } catch {
      return { data: {}, meta: productMeta(undefined), status: 200 };
    }
  }

  if (pathname === '/explore') return { data: {}, meta: simpleMeta('Explore'), status: 200 };
  if (pathname === '/wishlist') return { data: {}, meta: simpleMeta('Wishlist'), status: 200 };
  return { data: {}, meta: simpleMeta('Page not found'), status: 404 };
}
