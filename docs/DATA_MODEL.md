# Data model (Step 0)

Written before any UI. Code lives in `src/types/`, `src/lib/mappers.ts` and `src/lib/urlState.ts`.

## 1. API types (`src/types/api.ts`)

| Type | Endpoint |
|---|---|
| `ApiProductListResponse` `{ products, total, skip, limit }` | `/products`, `/products/search`, `/products/category/{slug}` |
| `ApiProduct` | item of the list, and `/products/{id}` |
| `ApiReview` | `ApiProduct.reviews[]` |
| `ApiCategory` `{ slug, name, url }` | `/products/categories` |

**Optional fields.** `brand`, `sku`, `warrantyInformation`, `shippingInformation`, `reviews`, `dimensions` are typed `?` because DummyJSON leaves `brand` out on some products (e.g. groceries), and we don't trust the others to always be there either.
*Why:* the compiler then forces the mapper to decide a fallback, so a component can never print `undefined`.

## 2. View models (`src/types/viewModels.ts`)

- `ProductCardVM`: `id, title, thumbnail, price, originalPrice | null, discountPercent | null, rating, stock: { level, label }`
- `ProductDetailVM` extends the card with `description, category, categoryLabel, images (never empty), brand | null, sku | null, warranty | null, shipping | null, reviews: ReviewVM[], metaDescription`
- `ReviewVM`: `id, author, rating, comment, date`
- `CategoryVM`: `slug, name`
- `ProductListVM`: `items, total, page, pageCount`

*Why:* components get only what they render (the card does not carry 25 API fields), and missing API values become explicit `null`s that the UI can hide on purpose.

## 3. Mapping (`src/lib/mappers.ts`, pure functions, unit tested)

| Function | Rule | Reason |
|---|---|---|
| `finalPrice(price, pct)` | `round2(price × (1 − pct/100))` | Computed once in the mapper, not in JSX, so card, detail and wishlist always show the same number and it is testable without rendering. |
| `visibleDiscount(pct)` | `Math.round(pct)`; `null` if under 1 | A "-0%" badge is noise; the card and detail check one `null` instead of re-deriving it. |
| `stockInfo(stock)` | `0` → out, `≤5` → low "Only n left", else "In stock (n left)" | The label and its colour level are decided together in one place, so the threshold is one constant. |
| `roundRating(r)` | 1 decimal | API gives `2.56`; the design shows `★ 4.6`. |
| `toProductCardVM`, `toProductDetailVM` | compose the above; `images` falls back to `[thumbnail]`; `metaDescription` capped to 160 chars | The UI never has to guard against an empty gallery. |

Mapping happens in `src/api/` right after `fetch`, so raw API types never cross into components.

## 4. URL state (`src/lib/urlState.ts`)

| Param | Values | Default (omitted from URL) |
|---|---|---|
| `q` | search text (trimmed) | `""` |
| `category` | category slug | `""` = all |
| `sort` | `relevance`, `price-asc`, `price-desc`, `rating-desc`, `rating-asc` | `relevance` |
| `page` | integer ≥ 1 | `1` |

- `parseCatalogQuery` turns invalid values (`page=-3`, `sort=foo`) into defaults, so a pasted URL can never crash the server render.
- `toSearchParams` leaves defaults out, so `/` and `/?page=1` are the same state.
- Changing `q`, `category` or `sort` resets `page` to 1.

*Why the URL and not React state:* the server can render the exact page from the URL alone, and back/forward/share work without extra code.

## 5. Fetch state (`src/types/state.ts`)

```ts
type FetchState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'empty' }
  | { status: 'error'; error: string };
```

Used by the list (`useProductList`) and the detail (`useProduct`).
*Why a union:* `data` only exists on success and `error` only on error, so states like "loading with an error" can't be built, and `switch (state.status)` covers every screen. `empty` is its own status (not `success` with `[]`) because it has its own design.

## SSR data hand-off

The server loads data for the URL, renders HTML, and writes `window.__INITIAL_DATA__ = { [key]: data }`. On the client, hooks start in `success` with that data during hydration and skip their first fetch when the key matches, so the browser does not fetch the same data twice. Keys are built from the request (e.g. `list:q=phone&page=2`, `product:12`).
