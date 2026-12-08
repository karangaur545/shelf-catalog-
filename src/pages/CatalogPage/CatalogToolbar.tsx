import { memo } from 'react';
import type { CatalogQuery, SortOption } from '../../types/state';
import type { CategoryVM } from '../../types/viewModels';
import { SORT_OPTIONS } from '../../lib/urlState';
import styles from './CatalogToolbar.module.css';

interface Props {
  query: CatalogQuery;
  categories: CategoryVM[];
  total: number | null; // null while loading
  onChange: (patch: Partial<CatalogQuery>) => void;
}

export const CatalogToolbar = memo(function CatalogToolbar({ query, categories, total, onChange }: Props) {
  // Keep a selected category visible even before the list has loaded.
  const hasSelected = !query.category || categories.some((c) => c.slug === query.category);

  return (
    <div className={styles.toolbar}>
      <label className={styles.field}>
        <span className={styles.label}>Category</span>
        <select
          className={styles.select}
          value={query.category}
          onChange={(e) => onChange({ category: e.target.value })}
        >
          <option value="">All</option>
          {!hasSelected && <option value={query.category}>{query.category}</option>}
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Sort</span>
        <select
          className={styles.select}
          value={query.sort}
          onChange={(e) => onChange({ sort: e.target.value as SortOption })}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>

      <p className={styles.count} aria-live="polite">
        {total === null ? ' ' : `${total} ${total === 1 ? 'result' : 'results'}`}
      </p>
    </div>
  );
});
