import { useCallback, useEffect, useRef, useState } from 'react';

interface Options {
  rootMargin?: string;
  /** Stop observing after the first time the element is visible. */
  once?: boolean;
}

/**
 * IntersectionObserver as a hook. Returns a callback ref and a boolean.
 * Server and first client render both return false, so no hydration mismatch.
 */
export function useInView<T extends Element>({ rootMargin = '0px', once = false }: Options = {}) {
  const [inView, setInView] = useState(false);
  const [node, setNode] = useState<T | null>(null);
  const onceRef = useRef(once);

  useEffect(() => {
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true); // very old browsers: just load it
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && onceRef.current) observer.disconnect();
      },
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, rootMargin]);

  const ref = useCallback((el: T | null) => setNode(el), []);
  return [ref, inView] as const;
}
