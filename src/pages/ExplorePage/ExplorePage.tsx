import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchProductsPage } from '../../api/products';
import { isAbortError } from '../../api/client';
import { useInView } from '../../hooks/useInView';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { simpleMeta } from '../../lib/meta';
import { PAGE_SIZE } from '../../lib/urlState';
import type { ProductCardVM } from '../../types/viewModels';
import { ProductCard, ProductCardSkeleton } from '../../components/ProductCard/ProductCard';
import { ErrorState } from '../../components/StatusMessage/StatusMessage';
import gridStyles from '../../components/ProductGrid/ProductGrid.module.css';
import styles from './ExplorePage.module.css';

type Status = 'idle' | 'loading' | 'error' | 'done';

/** CSR only: infinite scroll with an IntersectionObserver sentinel. */
export default function ExplorePage() {
  const meta = simpleMeta('Explore');
  useDocumentMeta(meta.title, meta.description);

  const [items, setItems] = useState<ProductCardVM[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const totalRef = useRef<number | null>(null);
  const loadingRef = useRef(false); // guards against double loads between renders
  const controllerRef = useRef<AbortController | null>(null);

  // Load the next page early, 400px before the sentinel is visible.
  const [sentinelRef, nearEnd] = useInView<HTMLDivElement>({ rootMargin: '400px' });

  const loadMore = useCallback(async (skip: number) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    const controller = new AbortController();
    controllerRef.current = controller;
    setStatus('loading');
    try {
      const page = await fetchProductsPage(skip, PAGE_SIZE, controller.signal);
      totalRef.current = page.total;
      const loaded = skip + page.items.length;
      setItems((prev) => [...prev, ...page.items]);
      setStatus(loaded >= page.total || page.items.length === 0 ? 'done' : 'idle');
    } catch (err) {
      if (controller.signal.aborted || isAbortError(err)) return;
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setStatus('error');
    } finally {
      loadingRef.current = false;
    }
  }, []);

  // Abort any request in flight when leaving the page.
  useEffect(() => () => controllerRef.current?.abort(), []);

  // Sentinel visible and idle -> next page. Re-checks after each load,
  // so a tall screen keeps loading until it is filled.
  useEffect(() => {
    if (nearEnd && status === 'idle') void loadMore(items.length);
  }, [nearEnd, status, items.length, loadMore]);

  return (
    <section aria-labelledby="explore-heading">
      <div className={styles.head}>
        <h1 id="explore-heading">Explore</h1>
        <p className="muted small" aria-live="polite">
          {totalRef.current !== null ? `Showing ${items.length} of ${totalRef.current}` : ' '}
        </p>
      </div>

      <ul className={gridStyles.grid}>
        {items.map((p) => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
        {(status === 'loading' || status === 'idle') &&
          Array.from({ length: items.length === 0 ? 8 : 4 }, (_, i) => (
            <li key={`sk-${i}`} aria-hidden="true">
              <ProductCardSkeleton />
            </li>
          ))}
      </ul>

      {status === 'error' && (
        <div className={styles.footer}>
          <ErrorState message={error} onRetry={() => void loadMore(items.length)} />
        </div>
      )}

      {status === 'done' && (
        <p className={`${styles.footer} ${styles.end} muted`}>You've seen all {items.length} products.</p>
      )}

      {/* Removed once done, so the observer stops cleanly at the last item. */}
      {status !== 'done' && <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />}
    </section>
  );
}
