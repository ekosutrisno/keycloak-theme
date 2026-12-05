/**
 * Small UI preferences kept in localStorage: whether the sidebar is collapsed to icons,
 * and the pages visited most recently (shown first in the quick search, as Cloudflare's
 * "Recents"). Every read tolerates blocked storage and bad data.
 */

export const SIDEBAR_KEY = "archscape.sidebarCollapsed";
export const RECENTS_KEY = "archscape.recentPages";
export const MAX_RECENTS = 5;

type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;

function safeStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export function readSidebarCollapsed(storage: Storage | undefined = safeStorage()): boolean {
  try {
    return storage?.getItem(SIDEBAR_KEY) === "true";
  } catch {
    return false;
  }
}

export function writeSidebarCollapsed(
  collapsed: boolean,
  storage: Storage | undefined = safeStorage(),
) {
  try {
    storage?.setItem(SIDEBAR_KEY, String(collapsed));
  } catch {
    // Private mode: the choice lasts for this page only.
  }
}

/** `path` moved to the front, without duplicates, at most `max` entries. */
export function pushRecent(recents: string[], path: string, max = MAX_RECENTS): string[] {
  return [path, ...recents.filter((entry) => entry !== path)].slice(0, max);
}

export function readRecents(storage: Storage | undefined = safeStorage()): string[] {
  try {
    const value: unknown = JSON.parse(storage?.getItem(RECENTS_KEY) ?? "[]");
    return Array.isArray(value)
      ? value.filter((entry): entry is string => typeof entry === "string").slice(0, MAX_RECENTS)
      : [];
  } catch {
    return [];
  }
}

/** Records a visit and returns the new list. */
export function recordRecent(path: string, storage: Storage | undefined = safeStorage()): string[] {
  const next = pushRecent(readRecents(storage), path);
  try {
    storage?.setItem(RECENTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore: recents are a convenience.
  }
  return next;
}

/** "⌘" on Apple platforms, "Ctrl" elsewhere, for the quick search shortcut hint. */
export function shortcutModifier(platform: string = globalThis.navigator?.platform ?? ""): string {
  return /mac|iphone|ipad|ipod/i.test(platform) ? "⌘" : "Ctrl";
}

/** True for the quick search shortcut: ⌘K / Ctrl+K, or "/" outside text fields. */
export function isQuickSearchShortcut(event: KeyboardEvent): boolean {
  if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k") {
    return true;
  }
  if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return false;
  const target = event.target as HTMLElement | null;
  return !(
    target &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName ?? ""))
  );
}
