import { Link } from 'react-router-dom';
import { useWishlist } from '../../hooks/useWishlist';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { simpleMeta } from '../../lib/meta';
import { ProductGrid } from '../../components/ProductGrid/ProductGrid';
import { StatusMessage } from '../../components/StatusMessage/StatusMessage';
import styles from '../ExplorePage/ExplorePage.module.css';

/** CSR only: everything comes from localStorage, no requests. */
export default function WishlistPage() {
  const meta = simpleMeta('Wishlist');
  useDocumentMeta(meta.title, meta.description);
  const { items } = useWishlist();

  return (
    <section aria-labelledby="wishlist-heading">
      <div className={styles.head}>
        <h1 id="wishlist-heading">Wishlist</h1>
        <p className="muted small">
          {items.length} saved {items.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      {items.length === 0 ? (
        <StatusMessage
          icon="♡"
          title="Your wishlist is empty"
          action={
            <Link to="/" className="btn btn-primary">
              Browse the catalog
            </Link>
          }
        >
          Tap the heart on any product to save it here.
        </StatusMessage>
      ) : (
        <ProductGrid products={items} />
      )}
    </section>
  );
}
