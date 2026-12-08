import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from '../Header/Header';
import styles from './Layout.module.css';

export function Layout() {
  const { pathname } = useLocation();

  // New route -> start at the top (catalog page changes are handled there).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <Header />
      <main id="main" className={`container ${styles.main}`}>
        <Outlet />
      </main>
      <footer className={`container ${styles.footer}`}>
        <p className="small muted">Shelf · data from DummyJSON</p>
      </footer>
    </div>
  );
}
