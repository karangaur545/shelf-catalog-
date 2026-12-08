import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { DEFAULT_QUERY, parseCatalogQuery, toSearchParams } from '../../lib/urlState';
import styles from './SearchBox.module.css';

export const SEARCH_DEBOUNCE_MS = 400;

/**
 * Header search. The URL is the source of truth: typing updates a local
 * value, and 400 ms after the last key it writes ?q= (page resets to 1).
 * Back/forward change the URL, and the input follows.
 */
export function SearchBox() {
  const location = useLocation();
  const navigate = useNavigate();
  const inputId = useId();

  const onCatalog = location.pathname === '/';
  const current = onCatalog ? parseCatalogQuery(new URLSearchParams(location.search)) : DEFAULT_QUERY;
  const urlQ = current.q;

  const [value, setValue] = useState(urlQ);
  const debounced = useDebouncedValue(value.trim(), SEARCH_DEBOUNCE_MS);
  const typedRef = useRef(false); // only navigate for user typing, not URL sync
  const committedRef = useRef<string | null>(null); // the q we wrote ourselves

  // URL changed from outside (back/forward, link): show it in the input.
  // Skip our own writes so letters typed after the debounce are not wiped.
  useEffect(() => {
    if (committedRef.current === urlQ) {
      committedRef.current = null;
      return;
    }
    typedRef.current = false;
    setValue(urlQ);
  }, [urlQ]);

  const commit = (q: string) => {
    if (q === urlQ && onCatalog) return;
    if (q !== urlQ) committedRef.current = q;
    const params = toSearchParams({ ...current, q, page: 1 });
    const search = params.toString();
    // Refining an existing search replaces the entry, so Back skips the
    // in-between keystrokes but still returns to the page before searching.
    navigate({ pathname: '/', search: search ? `?${search}` : '' }, { replace: onCatalog && !!urlQ && !!q });
  };

  useEffect(() => {
    if (!typedRef.current) return;
    commit(debounced);
    // Runs only when the debounced text changes; `commit` reads the latest URL.
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    commit(value.trim()); // Enter searches immediately
  };

  return (
    <form role="search" className={styles.form} onSubmit={onSubmit} action="/">
      <label htmlFor={inputId} className="visually-hidden">
        Search products
      </label>
      <span className={styles.icon} aria-hidden="true">
        ⌕
      </span>
      <input
        id={inputId}
        name="q"
        type="search"
        className={styles.input}
        placeholder="Search products..."
        autoComplete="off"
        value={value}
        onChange={(e) => {
          typedRef.current = true;
          setValue(e.target.value);
        }}
      />
    </form>
  );
}
