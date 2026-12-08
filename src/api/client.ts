export const API_BASE = 'https://dummyjson.com';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Optional artificial latency for testing loading states:
 * set VITE_API_DELAY=1500 in .env (DummyJSON supports ?delay=ms).
 */
const DELAY = Number(import.meta.env?.VITE_API_DELAY ?? 0) || 0;

export function buildUrl(path: string, params: Record<string, string | number | undefined> = {}): string {
  const url = new URL(path, API_BASE);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
  }
  if (DELAY) url.searchParams.set('delay', String(DELAY));
  return url.toString();
}

/** The single place that calls fetch. Every request can be aborted. */
export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new ApiError(`Request failed (${res.status})`, res.status);
  return (await res.json()) as T;
}

export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError';
}
