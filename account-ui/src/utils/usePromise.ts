import { type DependencyList, useEffect, useState } from "react";

export type PromiseFactoryFn<T> = (signal: AbortSignal) => Promise<T>;
export type PromiseResolvedFn<T> = (value: T) => void;

/**
 * Runs `factory` when `deps` change and hands the result to `callback`. Aborted
 * requests are ignored; other errors are thrown during render so the route's
 * error boundary shows them (the same contract as Keycloak's console).
 */
export function usePromise<T>(
  factory: PromiseFactoryFn<T>,
  callback: PromiseResolvedFn<T>,
  deps: DependencyList = [],
) {
  const [error, setError] = useState<unknown>();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    factory(signal).then(
      (value) => {
        if (!signal.aborted) callback(value);
      },
      (reason: unknown) => {
        if (signal.aborted || (reason instanceof Error && reason.name === "AbortError")) return;
        setError(reason);
      },
    );
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  if (error) throw error;
}
