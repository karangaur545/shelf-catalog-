import { createContext, useContext, type ReactNode } from 'react';

/**
 * Data the server already fetched for this URL, keyed by request
 * (e.g. "list:page=2", "product:12", "categories").
 */
export type InitialData = Record<string, unknown>;

declare global {
  interface Window {
    __INITIAL_DATA__?: InitialData;
  }
}

const InitialDataContext = createContext<InitialData>({});

export function InitialDataProvider({ value, children }: { value: InitialData; children: ReactNode }) {
  return <InitialDataContext.Provider value={value}>{children}</InitialDataContext.Provider>;
}

/**
 * True until the first client render has committed. After that, server data
 * is stale (the user navigated), so hooks must fetch for themselves.
 * Effects never run on the server, so there it always stays false.
 */
let hydrated = false;
export function markHydrated() {
  hydrated = true;
}

/** Server data for `key`, but only during SSR or the hydration render. */
export function useInitialData<T>(key: string): T | undefined {
  const data = useContext(InitialDataContext);
  if (hydrated) return undefined;
  return key in data ? (data[key] as T) : undefined;
}
