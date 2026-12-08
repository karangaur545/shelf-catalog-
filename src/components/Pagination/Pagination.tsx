import { Link } from 'react-router-dom';
import { getPageItems } from '../../lib/pagination';
import styles from './Pagination.module.css';

interface Props {
  page: number;
  pageCount: number;
  /** Builds the href for a page, so links are real URLs (work without JS, open in new tab). */
  hrefFor: (page: number) => string;
}

export function Pagination({ page, pageCount, hrefFor }: Props) {
  if (pageCount <= 1) return null;
  const items = getPageItems(page, pageCount);

  return (
    <nav className={styles.nav} aria-label="Pagination">
      {page > 1 ? (
        <Link to={hrefFor(page - 1)} className={styles.step} rel="prev">
          <span aria-hidden="true">‹</span> Prev
        </Link>
      ) : (
        <span className={`${styles.step} ${styles.disabled}`} aria-disabled="true">
          <span aria-hidden="true">‹</span> Prev
        </span>
      )}

      <ol className={styles.pages}>
        {items.map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <Link
                to={hrefFor(item)}
                className={`${styles.page} ${item === page ? styles.current : ''}`}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${item}`}
              >
                {item}
              </Link>
            </li>
          ) : (
            <li key={item} className={styles.ellipsis} aria-hidden="true">
              …
            </li>
          ),
        )}
      </ol>

      {page < pageCount ? (
        <Link to={hrefFor(page + 1)} className={styles.step} rel="next">
          Next <span aria-hidden="true">›</span>
        </Link>
      ) : (
        <span className={`${styles.step} ${styles.disabled}`} aria-disabled="true">
          Next <span aria-hidden="true">›</span>
        </span>
      )}
    </nav>
  );
}
