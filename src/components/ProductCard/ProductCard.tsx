import { memo } from 'react';
import { Link } from 'react-router-dom';
import type { ProductCardVM } from '../../types/viewModels';
import { formatPrice } from '../../lib/format';
import { Rating } from '../Rating/Rating';
import { WishlistButton } from '../WishlistButton/WishlistButton';
import styles from './ProductCard.module.css';

export const CARD_IMAGE_SIZE = 300;

interface Props {
  product: ProductCardVM;
}

/**
 * The title link stretches over the whole card (::after), so the card is one
 * tab stop and fully clickable; the heart is a separate button above it.
 * memo: lists re-render on wishlist changes, cards whose props didn't change skip.
 */
export const ProductCard = memo(function ProductCard({ product }: Props) {
  const out = product.stock.level === 'out';

  return (
    <article className={`${styles.card} ${out ? styles.out : ''}`}>
      <div className={styles.media}>
        <img
          src={product.thumbnail}
          alt={product.title}
          width={CARD_IMAGE_SIZE}
          height={CARD_IMAGE_SIZE}
          loading="lazy"
          decoding="async"
          className={styles.image}
        />
        {out ? (
          <span className={`${styles.badge} ${styles.badgeDanger}`}>Out of stock</span>
        ) : (
          product.discountPercent && <span className={styles.badge}>-{product.discountPercent}%</span>
        )}
        <WishlistButton product={product} className={styles.heart} />
      </div>

      <div className={styles.body}>
        <h3 className={styles.title}>
          <Link to={`/product/${product.id}`} className={styles.link}>
            {product.title}
          </Link>
        </h3>
        <Rating value={product.rating} />
        <div className={styles.prices}>
          <span className={styles.price}>{formatPrice(product.price)}</span>
          {product.originalPrice !== null && (
            <s className={styles.original}>
              <span className="visually-hidden">Was </span>
              {formatPrice(product.originalPrice)}
            </s>
          )}
        </div>
      </div>
    </article>
  );
});

export function ProductCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={`${styles.media} skeleton`} style={{ borderRadius: 0 }} />
      <div className={styles.body}>
        <div className="skeleton" style={{ height: 20, width: '90%' }} />
        <div className="skeleton" style={{ height: 20, width: '60%' }} />
        <div className="skeleton" style={{ height: 16, width: 48, marginTop: 4 }} />
        <div className="skeleton" style={{ height: 24, width: 72, marginTop: 4 }} />
      </div>
    </div>
  );
}
