/**
 * Raw DummyJSON response shapes. These mirror the API exactly and are only
 * used inside src/api and src/lib/mappers. Components never see them.
 *
 * Fields that DummyJSON leaves out for some products are marked optional
 * (e.g. `brand` is missing on groceries), so the mapper is forced to handle them.
 */

export interface ApiReview {
  rating: number;
  comment: string;
  date: string; // ISO string
  reviewerName: string;
  reviewerEmail: string;
}

export interface ApiDimensions {
  width: number;
  height: number;
  depth: number;
}

export interface ApiProduct {
  id: number;
  title: string;
  description: string;
  category: string; // category slug, e.g. "laptops"
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  tags: string[];
  brand?: string; // missing on some products
  sku?: string;
  weight?: number;
  dimensions?: ApiDimensions;
  warrantyInformation?: string;
  shippingInformation?: string;
  availabilityStatus?: 'In Stock' | 'Low Stock' | 'Out of Stock' | string;
  reviews?: ApiReview[];
  returnPolicy?: string;
  minimumOrderQuantity?: number;
  images: string[];
  thumbnail: string;
}

/** GET /products, /products/search, /products/category/{slug} */
export interface ApiProductListResponse {
  products: ApiProduct[];
  total: number;
  skip: number;
  limit: number;
}

/** One item of GET /products/categories */
export interface ApiCategory {
  slug: string;
  name: string;
  url: string;
}
