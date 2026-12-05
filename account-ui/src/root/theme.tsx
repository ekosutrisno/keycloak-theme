import { useCallback, useSyncExternalStore } from "react";

/**
 * Light/dark mode, shared with the login pages: the choice is stored in
 * localStorage under `theme` ("light" | "dark"), and `.dark` on <html> switches the
 * tokens. Without a stored choice it follows the operating system. index.ftl applies
 * it before the first paint, so there is no flash.
 */
export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const listeners = new Set<() => void>();
const media = () => window.matchMedia?.("(prefers-color-scheme: dark)");

function stored(): Theme | undefined {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "dark" || value === "light" ? value : undefined;
  } catch {
    return undefined;
  }
}

function current(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function apply(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
  listeners.forEach((listener) => listener());
}

/** Applies the stored or OS theme. With dark mode off for the realm, always light. */
export function initTheme(darkModeEnabled: boolean) {
  if (!darkModeEnabled) {
    apply("light");
    return;
  }
  apply(stored() ?? (media()?.matches ? "dark" : "light"));
  media()?.addEventListener("change", (event) => {
    if (!stored()) apply(event.matches ? "dark" : "light");
  });
  // Another tab (or the login page) changed the setting.
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) apply(stored() ?? (media()?.matches ? "dark" : "light"));
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, current, () => "light" as Theme);
  const setTheme = useCallback((next: Theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
    apply(next);
  }, []);
  return { theme, setTheme };
}
