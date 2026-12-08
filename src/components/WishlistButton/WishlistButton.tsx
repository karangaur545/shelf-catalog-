import type { ProductCardVM } from '../../types/viewModels';
import { useWishlist } from '../../hooks/useWishlist';
import styles from './WishlistButton.module.css';

interface Props {
  product: ProductCardVM;
  /** "icon" = round heart on cards; "full" = labelled button on the detail page. */
  variant?: 'icon' | 'full';
  className?: string;
}

export function WishlistButton({ product, variant = 'icon', className = '' }: Props) {
  const { has, toggle } = useWishlist();
  const saved = has(product.id);

  if (variant === 'full') {
    return (
      <button
        type="button"
        className={`btn ${saved ? '' : 'btn-primary'} ${styles.full} ${className}`}
        aria-pressed={saved}
        onClick={() => toggle(product)}
      >
        <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
        {saved ? 'Saved to wishlist' : 'Add to wishlist'}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`${styles.icon} ${saved ? styles.saved : ''} ${className}`}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
      onClick={() => toggle(product)}
    >
      <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
    </button>
  );
}
