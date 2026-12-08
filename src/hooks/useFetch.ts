import { useCallback, useEffect, useRef, useState } from 'react';
import type { FetchState } from '../types/state';
import { isAbortError } from '../api/client';
import { useInitialData } from '../data/initialData';

function toState<T>(data: T, isEmpty: (d: T) => boolean): FetchState<T> {
  return isEmpty(data) ? { status: 'empty' } : { status: 'success', data };
}

const never = () => false;

/**
 * Fetch keyed by `key`.
 * - Starts from server data when hydrating, and skips that first fetch.
 * - Aborts the previous request whenever the key changes or the component
 *   unmounts, so a slow old search can never overwrite a newer one.
 */
export function useFetch<T>(
  key: string,
  fetcher: (signal: AbortSignal) => Promise<T>,
  isEmpty: (data: T) => boolean = never,
) {
  const initial = useInitialData<T>(key);
  const [state, setState] = useState<FetchState<T>>(() =>
    initial !== undefined ? toState(initial, isEmpty) : { status: 'loading' },
  );
  // Key whose data is currently in state; lets us skip a refetch after hydration.
  const loadedKey = useRef<string | null>(initial !== undefined ? key : null);
  const [attempt, setAttempt] = useState(0);

  // Keep the latest callbacks without making them effect dependencies.
  const fetcherRef = useRef(fetcher);
  const isEmptyRef = useRef(isEmpty);
  useEffect(() => {
    fetcherRef.current = fetcher;
    isEmptyRef.current = isEmpty;
  });

  useEffect(() => {
    if (loadedKey.current === key) return;
    const controller = new AbortController();
    setState({ status: 'loading' });

    fetcherRef.current(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        loadedKey.current = key;
        setState(toState(data, isEmptyRef.current));
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || isAbortError(err)) return;
        setState({ status: 'error', error: err instanceof Error ? err.message : 'Something went wrong' });
      });

    return () => controller.abort();
  }, [key, attempt]);

  const retry = useCallback(() => {
    loadedKey.current = null;
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry };
}
