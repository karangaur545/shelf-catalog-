import { Link } from 'react-router-dom';
import type { ProductDetailVM, StockLevel } from '../../types/viewModels';
import { formatPrice } from '../../lib/format';
import { toSearchParams, DEFAULT_QUERY } from '../../lib/urlState';
import { Rating } from '../../components/Rating/Rating';
import { WishlistButton } from '../../components/WishlistButton/WishlistButton';
import styles from './ProductInfo.module.css';

const STOCK_CLASS: Record<StockLevel, string> = { in: styles.in, low: styles.low, out: styles.out };

export function ProductInfo({ product }: { product: ProductDetailVM }) {
  const out = product.stock.level === 'out';
  const specs: [string, string | null][] = [
    ['Brand', product.brand],
    ['SKU', product.sku],
    ['Warranty', product.warranty],
    ['Shipping', product.shipping],
  ];
  const categoryHref = `/?${toSearchParams({ ...DEFAULT_QUERY, category: product.category })}`;

  return (
    <div className={styles.info}>
      <div className={styles.meta}>
        <Link to={categoryHref} className={styles.chip}>
          {product.categoryLabel}
        </Link>
        <span className={`${styles.stock} ${STOCK_CLASS[product.stock.level]}`}>{product.stock.label}</span>
      </div>

      <h1>{product.title}</h1>

      <Rating value={product.rating} variant="stars" count={product.reviews.length} />

      <div className={`${styles.prices} ${out ? styles.priceOut : ''}`}>
        <span className={styles.price}>{formatPrice(product.price)}</span>
        {product.originalPrice !== null && (
          <>
            <s className={styles.original}>
              <span className="visually-hidden">Was </span>
              {formatPrice(product.originalPrice)}
            </s>
            <span className={styles.discount}>-{product.discountPercent}%</span>
          </>
        )}
      </div>

      <p className={styles.description}>{product.description}</p>

      <dl className={styles.specs}>
        {specs
          .filter((s): s is [string, string] => s[1] !== null)
          .map(([label, value]) => (
            <div key={label} className={styles.spec}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>

      <div>
        <WishlistButton product={product} variant="full" />
      </div>
    </div>
  );
}
