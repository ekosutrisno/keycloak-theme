import { useCallback, useReducer } from "react";

/** Data the pages loaded, kept for this visit to the console (it is gone on reload). */
const cache = new Map<string, unknown>();

/**
 * Like useState, but the value outlives the page: coming back to a page shows what it
 * last loaded straight away, while its usePromise fetches the fresh data. So switching
 * pages shows the real content instead of a skeleton that then changes size.
 *
 * `key` names the data, including anything it depends on (a filter, a page number).
 */
export function useCachedState<T>(key: string) {
  const [, rerender] = useReducer((n: number) => n + 1, 0);
  const set = useCallback(
    (value: T) => {
      cache.set(key, value);
      rerender();
    },
    [key],
  );
  return [cache.get(key) as T | undefined, set] as const;
}

/** Forgets everything cached (tests). */
export function clearCachedState() {
  cache.clear();
}
