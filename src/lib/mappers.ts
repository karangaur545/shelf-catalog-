import type { ApiCategory, ApiProduct, ApiReview } from '../types/api';
import type {
  CategoryVM,
  ProductCardVM,
  ProductDetailVM,
  ReviewVM,
  StockInfo,
} from '../types/viewModels';

/** Stock at or below this number shows a "low" warning. */
export const LOW_STOCK_THRESHOLD = 5;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Final price after discount, rounded to cents. */
export function finalPrice(price: number, discountPercentage: number): number {
  const pct = Number.isFinite(discountPercentage) ? discountPercentage : 0;
  return round2(price * (1 - pct / 100));
}

/** Whole-number discount, or null when it would display as 0%. */
export function visibleDiscount(discountPercentage: number): number | null {
  const pct = Math.round(discountPercentage || 0);
  return pct >= 1 ? pct : null;
}

export function stockInfo(stock: number): StockInfo {
  if (stock <= 0) return { level: 'out', label: 'Out of stock' };
  if (stock <= LOW_STOCK_THRESHOLD) return { level: 'low', label: `Only ${stock} left` };
  return { level: 'in', label: `In stock (${stock} left)` };
}

export function roundRating(rating: number): number {
  return Math.round((rating || 0) * 10) / 10;
}

export function slugToLabel(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function toProductCardVM(p: ApiProduct): ProductCardVM {
  const discount = visibleDiscount(p.discountPercentage);
  return {
    id: p.id,
    title: p.title,
    thumbnail: p.thumbnail,
    price: discount ? finalPrice(p.price, p.discountPercentage) : round2(p.price),
    originalPrice: discount ? round2(p.price) : null,
    discountPercent: discount,
    rating: roundRating(p.rating),
    stock: stockInfo(p.stock),
  };
}

function toReviewVM(r: ApiReview, index: number, productId: number): ReviewVM {
  return {
    id: `${productId}-${index}`,
    author: r.reviewerName,
    rating: r.rating,
    comment: r.comment,
    date: r.date,
  };
}

export function toProductDetailVM(p: ApiProduct): ProductDetailVM {
  const description = p.description ?? '';
  return {
    ...toProductCardVM(p),
    description,
    category: p.category,
    categoryLabel: slugToLabel(p.category),
    images: p.images?.length ? p.images : [p.thumbnail],
    brand: p.brand ?? null,
    sku: p.sku ?? null,
    warranty: p.warrantyInformation ?? null,
    shipping: p.shippingInformation ?? null,
    reviews: (p.reviews ?? []).map((r, i) => toReviewVM(r, i, p.id)),
    metaDescription: description.length > 160 ? `${description.slice(0, 157)}...` : description,
  };
}

export function toCategoryVM(c: ApiCategory): CategoryVM {
  return { slug: c.slug, name: c.name };
}
