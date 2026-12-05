import type { TFunction } from "i18next";

/** True for Keycloak's `${messageKey}` references. */
export const isBundleKey = (value: unknown): value is string =>
  typeof value === "string" && value.includes("${");

export const unWrap = (key: string) => key.substring(2, key.length - 1);

/**
 * Translates a Keycloak display value: `${key}` becomes `t(key)`, anything else is
 * looked up as-is (and falls back to itself), as Keycloak's own console does.
 */
export function label(t: TFunction, text: string | undefined, fallback?: string, prefix?: string) {
  const value = text || fallback;
  const bundleKey = isBundleKey(value) ? unWrap(value) : value;
  const key = prefix ? `${prefix}.${bundleKey}` : bundleKey;
  return t(key || "", { defaultValue: bundleKey ?? "" });
}
