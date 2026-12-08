/**
 * Tiny external store backed by localStorage, for useSyncExternalStore.
 * Safe on the server (no window) and when storage throws (private mode, quota).
 */
export function createLocalStore<T>(key: string, fallback: T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cachedValue: T = fallback;

  const read = (): string | null => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  function getSnapshot(): T {
    const raw = read();
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      try {
        cachedValue = raw === null ? fallback : (JSON.parse(raw) as T);
      } catch {
        cachedValue = fallback;
      }
    }
    return cachedValue; // same reference while unchanged, as React requires
  }

  function set(value: T) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or blocked: keep working in memory for this render */
      cachedRaw = JSON.stringify(value);
      cachedValue = value;
    }
    listeners.forEach((l) => l());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) listener(); // other tabs
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }

  const getServerSnapshot = () => fallback;

  return { getSnapshot, getServerSnapshot, subscribe, set };
}
