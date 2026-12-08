import { useCallback } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { fetchProduct } from '../../api/products';
import { useFetch } from '../../hooks/useFetch';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { productMeta } from '../../lib/meta';
import type { ProductDetailVM } from '../../types/viewModels';
import { ErrorState, StatusMessage } from '../../components/StatusMessage/StatusMessage';
import { Gallery } from './Gallery';
import { ProductInfo } from './ProductInfo';
import { LazyReviews } from './LazyReviews';
import styles from './ProductPage.module.css';

const isMissing = (p: ProductDetailVM | null) => p === null;

export function ProductPage() {
  const { id = '' } = useParams();
  const { state, retry } = useFetch(`product:${id}`, (signal) => fetchProduct(id, signal), isMissing);

  const product = state.status === 'success' ? state.data : null;
  const meta = productMeta(state.status === 'loading' ? undefined : product);
  useDocumentMeta(state.status === 'loading' ? 'Loading… | Shelf' : meta.title, meta.description);

  return (
    <article className={styles.page}>
      <BackLink />

      {state.status === 'loading' && <DetailSkeleton />}
      {state.status === 'error' && <ErrorState message={state.error} onRetry={retry} />}
      {state.status === 'empty' && (
        <StatusMessage
          icon="?"
          title="Product not found"
          action={
            <Link to="/" className="btn btn-primary">
              Go to catalog
            </Link>
          }
        >
          It may have been removed, or the link is wrong.
        </StatusMessage>
      )}

      {product && (
        <>
          <div className={styles.top}>
            <Gallery images={product.images} title={product.title} />
            <ProductInfo product={product} />
          </div>
          <LazyReviews key={product.id} reviews={product.reviews} />
        </>
      )}
    </article>
  );
}

/** Goes back (keeping catalog page, search and filters) when we came from inside the app. */
function BackLink() {
  const navigate = useNavigate();
  const location = useLocation();
  const cameFromApp = location.key !== 'default';

  const onClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!cameFromApp || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      navigate(-1);
    },
    [cameFromApp, navigate],
  );

  return (
    <Link to="/" onClick={onClick} className={styles.back}>
      <span aria-hidden="true">‹</span> Back to catalog
    </Link>
  );
}

function DetailSkeleton() {
  return (
    <div className={styles.top} role="status" aria-label="Loading product">
      <div className="skeleton" style={{ aspectRatio: '1 / 1', borderRadius: 12 }} />
      <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
        <div className="skeleton" style={{ height: 24, width: 120 }} />
        <div className="skeleton" style={{ height: 40, width: '80%' }} />
        <div className="skeleton" style={{ height: 20, width: 180 }} />
        <div className="skeleton" style={{ height: 32, width: 220 }} />
        <div className="skeleton" style={{ height: 96 }} />
        <div className="skeleton" style={{ height: 44, width: 200 }} />
      </div>
    </div>
  );
}
