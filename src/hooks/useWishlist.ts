import { useCallback, useSyncExternalStore } from 'react';
import type { ProductCardVM } from '../types/viewModels';
import { createLocalStore } from '../lib/storage';

const EMPTY: ProductCardVM[] = [];

/** We store the whole card VM so /wishlist renders without any request. */
export const wishlistStore = createLocalStore<ProductCardVM[]>('shelf:wishlist', EMPTY);

export function useWishlist() {
  // Server snapshot is [], so the server and the hydration render agree;
  // React then re-renders with the real localStorage value.
  const items = useSyncExternalStore(
    wishlistStore.subscribe,
    wishlistStore.getSnapshot,
    wishlistStore.getServerSnapshot,
  );

  const has = useCallback((id: number) => items.some((p) => p.id === id), [items]);

  const toggle = useCallback((product: ProductCardVM) => {
    const current = wishlistStore.getSnapshot();
    const exists = current.some((p) => p.id === product.id);
    wishlistStore.set(exists ? current.filter((p) => p.id !== product.id) : [product, ...current]);
  }, []);

  return { items, count: items.length, has, toggle };
}
