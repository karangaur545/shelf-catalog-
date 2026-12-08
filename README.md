# Shelf: product catalog (React + Vite SSR)
vercel link -  https://shelf-catalog-six.vercel.app/

A small product catalog on the [DummyJSON](https://dummyjson.com/docs/products) API. Plain React 18 + TypeScript + React Router, server-rendered with a small Express server (the official Vite SSR setup). No framework, no component library.

## Run it

Requires Node 18+ (uses the built-in `fetch` on the server).

```bash
npm install

npm run dev          # CSR only: Vite dev server, http://localhost:5173
npm run dev:ssr      # SSR in dev: Express + Vite middleware, http://localhost:5173
npm run build && npm start   # SSR production build, http://localhost:5173

npm test             # Vitest: mapper, URL state, pagination, ProductCard
npm run typecheck    # tsc --noEmit
```

To see loading states, create `.env` with `VITE_API_DELAY=1500` (DummyJSON's `?delay=` param is added to every request).

## Deploy (Vercel)

`vercel.json` builds the app, serves `dist/client/assets` as static files and sends every other request to `api/index.js`, which re-exports the same Express SSR app from `server.js`. The build moves `index.html` out of `dist/client` so `/` is always server-rendered. Locally nothing changes: `npm start` still runs `app.listen`.

## Structure

```
server.js                 Express: dev (Vite middleware) and prod (static + SSR bundle)
index.html                template with <!--app-head-->, <!--app-html-->, <!--app-data-->
docs/DATA_MODEL.md        Step 0: types, view models, mapping, URL state, fetch state
src/
  entry-server.tsx        loads route data -> renderToString -> HTML + data + <title>/<meta>
  entry-client.tsx        hydrateRoot when server data exists, else createRoot (npm run dev)
  App.tsx                 routes; Explore/Wishlist are React.lazy + client-only
  api/                    the only place that calls fetch (client.ts, products.ts)
  types/                  api.ts (raw), viewModels.ts (UI), state.ts (FetchState, CatalogQuery)
  lib/                    mappers, urlState, meta, pagination, format, storage
  data/                   SSR hand-off (initialData.tsx) and server route loaders
  hooks/                  useFetch, useDebouncedValue, useInView, useWishlist, useTheme, useDocumentMeta
  components/             Header, SearchBox, ProductCard, ProductGrid, Pagination, Rating, ...
  pages/                  CatalogPage, ProductPage (+ Gallery, ProductInfo, lazy Reviews), Explore, Wishlist
  styles/global.css       design tokens as CSS variables (+ dark theme)
```

## How SSR works

1. `server.js` passes the URL to `render(url)` in `entry-server.tsx`.
2. `data/loaders.ts` matches the route and fetches what it needs (list + categories for `/`, the product for `/product/:id`), using the same `src/api` functions as the client.
3. React renders to a string inside `StaticRouter` with the data in context. The server writes `<title>`/`<meta description>`, the HTML, and `window.__INITIAL_DATA__` (with `<` escaped so product text can't break out of the script tag).
4. The client hydrates with the same data. `useFetch` starts in `success` and skips its first request when the data's key matches, so **the browser does not refetch on load**. After hydration (`markHydrated()` in `App`), every new screen fetches for itself.
5. Unknown routes and missing products return HTTP **404**.

Client-only parts never touch `window` on the server: wishlist and theme use `useSyncExternalStore` with a server snapshot (so the hydration render matches the server); Explore/Wishlist pages render a skeleton on the server (`ClientOnly`), then load their lazy chunk. Reviews are never rendered on the server.

If the API fails during SSR, the page still renders (with skeletons) and the client retries, showing the error state with Retry if it fails again.

## Search + category decision

**Finding (tested by hand):** `/products`, `/products/search` and `/products/category/{slug}` all support `limit`/`skip` and `sortBy`/`order`. But search has no category filter, and the category endpoint has no `q`.

**Choice:** when both `q` and `category` are set, I call `/products/search?q=…&limit=0&sortBy=…` (all matches, sorted by the API), filter by category on our side, then paginate on our side (12 per page). With only one of them set, the matching endpoint is used with server-side pagination.

**Why:** the user keeps both filters (no surprising reset), counts and pages stay correct, and search result sets are small (a few dozen at most), so fetching all matches is cheap. The logic sits in one function (`fetchProductList` in `src/api/products.ts`). Trade-off: in that one case, a page request downloads all matches instead of 12.

## Other decisions

- **URL is the only state for the list** (`q`, `category`, `sort`, `page`). Defaults are left out of the URL; invalid values fall back to defaults. Filters and sort reset to page 1. Back/forward and pasted URLs just work, also on the server.
- **Stale search results can't appear:** every request gets an `AbortController`, and changing the key aborts the old one (and late responses are ignored). Search is debounced 400 ms; Enter searches at once. Refining a search uses `replace`, so Back doesn't step through every keystroke.
- **Pagination uses real `<Link href>`s**, so it works without JS and can open in a new tab.
- **Price, discount, stock label and rating are computed in the mapper** (`src/lib/mappers.ts`), not in JSX: one tested place, the same numbers on card, detail and wishlist.
- **List requests use `select=`** to download only card fields.
- **Images:** cards and thumbnails use `loading="lazy"` with fixed `width`/`height` and `aspect-ratio: 1/1` (no layout shift). The detail page's main image is **eager** with `fetchpriority="high"` on purpose: it's the largest element above the fold, and lazy-loading it would only slow the page down.
- **Reviews** are a `React.lazy` chunk loaded when the section is 200px from the viewport (`useInView`).
- **Wishlist** stores the whole card view model in `localStorage`, so `/wishlist` needs no requests. It syncs across tabs (`storage` event).
- **Accessibility:** the card is one tab stop (stretched title link) plus the heart button; 2px primary focus outline; alt text on images; `aria-current` on the current page; live region for result counts; skip link; the mobile menu uses `aria-expanded`.
- **No TanStack Query:** the needs (one list, one detail, abort, SSR hand-off) fit in a 60-line `useFetch`, which is easier to explain than a library's SSR hydration setup.

## What's finished

- **Must:** Catalog (SSR, 12/page, URL pagination, debounced search, category, sort, skeleton/empty/error + retry), Detail (SSR, gallery with thumbnails, price/discount, stock, rating, title + meta description), lazy Reviews.
- **Should:** Explore (IntersectionObserver infinite scroll, bottom skeletons, stops at the last item, retry on error), Wishlist (heart on every card, localStorage, header badge).
- **Bonus:** dark mode (follows system; toggle cycles System → Light → Dark, no flash on load), unit tests for the mapper and `ProductCard`.

## Skipped / would do next

- E2E tests (Playwright) for the back/forward and SSR-without-JS flows; I checked those by hand.
- Streaming SSR (`renderToPipeableStream`); `renderToString` is enough since all data is loaded before render.
- Caching API responses on the server (e.g. categories, which rarely change).
- A real icon set (unicode glyphs are used for heart/search/theme).

## AI usage

<!-- The brief requires this. Keep it accurate. -->
I used Claude (Anthropic) to help write this project: data model, components, SSR setup, styles, tests and this README. I've reviewed the code and can explain every line.
