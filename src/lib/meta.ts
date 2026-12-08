import type { CatalogQuery } from '../types/state';
import type { ProductDetailVM } from '../types/viewModels';
import { slugToLabel } from './mappers';

/** Shared by the server (first HTML) and the client (navigation), so both always agree. */

export const SITE_NAME = 'Shelf';
const DEFAULT_DESCRIPTION = 'Browse products by category, search and sort on Shelf.';

export interface PageMeta {
  title: string;
  description: string;
}

export function catalogMeta(query: CatalogQuery): PageMeta {
  const parts: string[] = [];
  if (query.q) parts.push(`"${query.q}"`);
  if (query.category) parts.push(slugToLabel(query.category));
  if (query.page > 1) parts.push(`Page ${query.page}`);
  return {
    title: parts.length ? `${parts.join(' · ')} | ${SITE_NAME}` : `Catalog | ${SITE_NAME}`,
    description: DEFAULT_DESCRIPTION,
  };
}

export function productMeta(product: ProductDetailVM | null | undefined): PageMeta {
  if (!product) return { title: `Product not found | ${SITE_NAME}`, description: DEFAULT_DESCRIPTION };
  return { title: `${product.title} | ${SITE_NAME}`, description: product.metaDescription };
}

export function simpleMeta(name: string): PageMeta {
  return { title: `${name} | ${SITE_NAME}`, description: DEFAULT_DESCRIPTION };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function renderHead(meta: PageMeta): string {
  return `<title>${escapeHtml(meta.title)}</title>\n<meta name="description" content="${escapeHtml(meta.description)}" />`;
}
