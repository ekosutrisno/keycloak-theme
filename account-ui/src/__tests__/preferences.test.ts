import { beforeEach, describe, expect, it } from "vite-plus/test";
import {
  isQuickSearchShortcut,
  MAX_RECENTS,
  pushRecent,
  readRecents,
  readSidebarCollapsed,
  RECENTS_KEY,
  recordRecent,
  shortcutModifier,
  SIDEBAR_KEY,
  writeSidebarCollapsed,
} from "@/root/preferences";
import { displayName, initials } from "@/utils/profile";

const blocked = {
  getItem(): string | null {
    throw new Error("SecurityError");
  },
  setItem() {
    throw new Error("QuotaExceededError");
  },
};

beforeEach(() => localStorage.clear());

describe("sidebar preference", () => {
  it("defaults to expanded and round-trips", () => {
    expect(readSidebarCollapsed()).toBe(false);
    writeSidebarCollapsed(true);
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe("true");
    expect(readSidebarCollapsed()).toBe(true);
    writeSidebarCollapsed(false);
    expect(readSidebarCollapsed()).toBe(false);
  });

  it("survives blocked storage", () => {
    expect(readSidebarCollapsed(blocked)).toBe(false);
    expect(() => writeSidebarCollapsed(true, blocked)).not.toThrow();
  });
});

describe("recent pages", () => {
  it("moves a page to the front without duplicates, capped", () => {
    expect(pushRecent(["a", "b", "c"], "b")).toEqual(["b", "a", "c"]);
    expect(pushRecent([], "a")).toEqual(["a"]);
    expect(pushRecent(["1", "2", "3"], "4", 3)).toEqual(["4", "1", "2"]);
  });

  it("records visits in storage, newest first", () => {
    recordRecent("groups");
    recordRecent("");
    expect(recordRecent("groups")).toEqual(["groups", ""]);
    expect(readRecents()).toEqual(["groups", ""]);
    for (let i = 0; i < 10; i++) recordRecent(`p${i}`);
    expect(readRecents()).toHaveLength(MAX_RECENTS);
  });

  it("ignores bad data and blocked storage", () => {
    localStorage.setItem(RECENTS_KEY, "{not json");
    expect(readRecents()).toEqual([]);
    localStorage.setItem(RECENTS_KEY, JSON.stringify({ a: 1 }));
    expect(readRecents()).toEqual([]);
    localStorage.setItem(RECENTS_KEY, JSON.stringify(["ok", 3, null, "fine"]));
    expect(readRecents()).toEqual(["ok", "fine"]);
    expect(readRecents(blocked)).toEqual([]);
    expect(recordRecent("x", blocked)).toEqual(["x"]);
  });
});

describe("quick search shortcut", () => {
  const key = (init: KeyboardEventInit, target?: HTMLElement) => {
    const event = new KeyboardEvent("keydown", { bubbles: true, ...init });
    if (target) Object.defineProperty(event, "target", { value: target });
    return event;
  };

  it("shows ⌘ on Apple platforms and Ctrl elsewhere", () => {
    expect(shortcutModifier("MacIntel")).toBe("⌘");
    expect(shortcutModifier("iPhone")).toBe("⌘");
    expect(shortcutModifier("Win32")).toBe("Ctrl");
    expect(shortcutModifier("Linux x86_64")).toBe("Ctrl");
  });

  it("accepts ⌘K and Ctrl+K, in either case", () => {
    expect(isQuickSearchShortcut(key({ key: "k", metaKey: true }))).toBe(true);
    expect(isQuickSearchShortcut(key({ key: "K", ctrlKey: true }))).toBe(true);
    expect(isQuickSearchShortcut(key({ key: "k" }))).toBe(false);
    expect(isQuickSearchShortcut(key({ key: "k", ctrlKey: true, altKey: true }))).toBe(false);
  });

  it("accepts '/' only outside text fields", () => {
    expect(isQuickSearchShortcut(key({ key: "/" }, document.body))).toBe(true);
    expect(isQuickSearchShortcut(key({ key: "/" }, document.createElement("input")))).toBe(false);
    expect(isQuickSearchShortcut(key({ key: "/" }, document.createElement("textarea")))).toBe(
      false,
    );
    const editable = document.createElement("div");
    Object.defineProperty(editable, "isContentEditable", { value: true });
    expect(isQuickSearchShortcut(key({ key: "/" }, editable))).toBe(false);
    expect(isQuickSearchShortcut(key({ key: "/", ctrlKey: true }, document.body))).toBe(false);
  });
});

describe("profile helpers", () => {
  it("builds the display name from the best available claims", () => {
    expect(displayName({ given_name: "Ada", family_name: "Lovelace", name: "x" })).toBe(
      "Ada Lovelace",
    );
    expect(displayName({ given_name: "Ada" })).toBe("Ada");
    expect(displayName({ name: " Grace Hopper " })).toBe("Grace Hopper");
    expect(displayName({ preferred_username: "ghopper" })).toBe("ghopper");
    expect(displayName({})).toBe("");
  });

  it("makes up to two initials, safely for any script", () => {
    expect(initials("Ada Lovelace")).toBe("AL");
    expect(initials("ada  king lovelace")).toBe("AK");
    expect(initials("ghopper")).toBe("G");
    expect(initials("")).toBe("?");
    expect(initials("   ")).toBe("?");
    expect(initials("😀 smile")).toBe("😀S");
  });
});
