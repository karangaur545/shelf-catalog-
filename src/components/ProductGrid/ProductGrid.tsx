import type { ProductCardVM } from '../../types/viewModels';
import { PAGE_SIZE } from '../../lib/urlState';
import { ProductCard, ProductCardSkeleton } from '../ProductCard/ProductCard';
import styles from './ProductGrid.module.css';

export function ProductGrid({ products }: { products: ProductCardVM[] }) {
  return (
    <ul className={styles.grid}>
      {products.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} />
        </li>
      ))}
    </ul>
  );
}

export function GridSkeleton({ count = PAGE_SIZE }: { count?: number }) {
  return (
    <div className={styles.grid} role="status" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
