/**
 * View models: the smaller, UI-ready shapes components receive.
 * Every value here is already computed and formatted-ready, so components
 * only render; they never do business math.
 */

export type StockLevel = 'in' | 'low' | 'out';

export interface StockInfo {
  level: StockLevel;
  label: string; // "In stock (12 left)", "Only 3 left", "Out of stock"
}

export interface ProductCardVM {
  id: number;
  title: string;
  thumbnail: string;
  price: number; // final price after discount, rounded to cents
  originalPrice: number | null; // null when there is no visible discount
  discountPercent: number | null; // whole number, e.g. 15
  rating: number; // rounded to 1 decimal
  stock: StockInfo;
}

export interface ReviewVM {
  id: string; // stable key: no id in the API
  author: string;
  rating: number;
  comment: string;
  date: string; // ISO, formatted by the component per locale
}

export interface ProductDetailVM extends ProductCardVM {
  description: string;
  category: string; // slug
  categoryLabel: string; // "Mobile Accessories"
  images: string[]; // never empty: falls back to [thumbnail]
  brand: string | null;
  sku: string | null;
  warranty: string | null;
  shipping: string | null;
  reviews: ReviewVM[];
  metaDescription: string; // <= 160 chars, for <meta name="description">
}

export interface CategoryVM {
  slug: string;
  name: string;
}

export interface ProductListVM {
  items: ProductCardVM[];
  total: number;
  page: number;
  pageCount: number;
}
