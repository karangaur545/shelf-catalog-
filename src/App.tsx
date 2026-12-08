import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout/Layout';
import { ClientOnly } from './components/ClientOnly';
import { GridSkeleton } from './components/ProductGrid/ProductGrid';
import { markHydrated } from './data/initialData';
import { CatalogPage } from './pages/CatalogPage/CatalogPage';
import { ProductPage } from './pages/ProductPage/ProductPage';
import { NotFoundPage } from './pages/NotFoundPage';
import './styles/global.css';

// CSR-only pages are split into their own chunks.
const ExplorePage = lazy(() => import('./pages/ExplorePage/ExplorePage'));
const WishlistPage = lazy(() => import('./pages/WishlistPage/WishlistPage'));

function ClientPage({ children }: { children: React.ReactNode }) {
  const fallback = <GridSkeleton count={8} />;
  return (
    <ClientOnly fallback={fallback}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </ClientOnly>
  );
}

export function App() {
  // Children's effects run first, so they still see server data; after this
  // every new mount fetches its own data.
  useEffect(() => markHydrated(), []);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<CatalogPage />} />
        <Route path="product/:id" element={<ProductPage />} />
        <Route path="explore" element={<ClientPage><ExplorePage /></ClientPage>} />
        <Route path="wishlist" element={<ClientPage><WishlistPage /></ClientPage>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
