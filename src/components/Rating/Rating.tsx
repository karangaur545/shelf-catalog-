import styles from './Rating.module.css';

interface Props {
  value: number; // 0–5, already rounded by the mapper
  /** "stars" shows 5 stars (detail/reviews); "compact" shows "★ 4.6" (cards). */
  variant?: 'compact' | 'stars';
  count?: number;
}

export function Rating({ value, variant = 'compact', count }: Props) {
  const label = `Rated ${value.toFixed(1)} out of 5${count !== undefined ? `, ${count} reviews` : ''}`;

  if (variant === 'compact') {
    return (
      <span className={styles.compact} aria-label={label} role="img">
        <span className={styles.star} aria-hidden="true">★</span> {value.toFixed(1)}
      </span>
    );
  }

  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className={styles.row}>
      <span className={styles.stars} role="img" aria-label={label}>
        <span aria-hidden="true" className={styles.empty}>★★★★★</span>
        <span aria-hidden="true" className={styles.filled} style={{ width: `${pct}%` }}>
          ★★★★★
        </span>
      </span>
      <span className={styles.value} aria-hidden="true">
        {value.toFixed(1)}
        {count !== undefined && <span className="muted"> ({count} {count === 1 ? 'review' : 'reviews'})</span>}
      </span>
    </span>
  );
}
