import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { createLocalStore } from '../lib/storage';

export type ThemePref = 'system' | 'light' | 'dark';

const themeStore = createLocalStore<ThemePref>('shelf:theme', 'system');
const NEXT: Record<ThemePref, ThemePref> = { system: 'light', light: 'dark', dark: 'system' };

/**
 * "system" follows prefers-color-scheme through CSS alone.
 * "light"/"dark" set data-theme on <html>; an inline script in index.html
 * applies it before first paint so there is no flash.
 */
export function useTheme() {
  const pref = useSyncExternalStore(themeStore.subscribe, themeStore.getSnapshot, themeStore.getServerSnapshot);

  useEffect(() => {
    const root = document.documentElement;
    if (pref === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', pref);
  }, [pref]);

  const cycle = useCallback(() => themeStore.set(NEXT[themeStore.getSnapshot()]), []);
  return { pref, cycle };
}
