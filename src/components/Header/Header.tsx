import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useWishlist } from '../../hooks/useWishlist';
import { useTheme, type ThemePref } from '../../hooks/useTheme';
import { SearchBox } from '../SearchBox/SearchBox';
import styles from './Header.module.css';

const THEME_LABEL: Record<ThemePref, string> = { system: 'System', light: 'Light', dark: 'Dark' };
const THEME_ICON: Record<ThemePref, string> = { system: '◐', light: '☀', dark: '☾' };

export function Header() {
  const { count } = useWishlist();
  const { pref, cycle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close the mobile menu after navigating.
  useEffect(() => setMenuOpen(false), [location.pathname, location.search]);

  const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${styles.link} ${styles.active}` : styles.link);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo} aria-label="Shelf, go to catalog">
          Shelf
        </Link>

        <div className={styles.search}>
          <SearchBox />
        </div>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="main-nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span aria-hidden="true">☰</span>
          <span className="visually-hidden">Menu</span>
          {count > 0 && <span className={styles.dot} aria-hidden="true" />}
        </button>

        <nav id="main-nav" aria-label="Main" className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}>
          <NavLink to="/" end className={navClass}>
            Catalog
          </NavLink>
          <NavLink to="/explore" className={navClass}>
            Explore
          </NavLink>
          <NavLink to="/wishlist" className={navClass} aria-label={`Wishlist, ${count} items`}>
            <span aria-hidden="true">♥</span>
            <span className={styles.badge} aria-hidden="true">
              {count}
            </span>
          </NavLink>
          <button
            type="button"
            className={styles.theme}
            onClick={cycle}
            aria-label={`Theme: ${THEME_LABEL[pref]}. Change theme`}
            title={`Theme: ${THEME_LABEL[pref]}`}
          >
            <span aria-hidden="true">{THEME_ICON[pref]}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
