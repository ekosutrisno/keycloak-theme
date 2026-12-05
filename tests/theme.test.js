import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

// theme.js is a classic script: importing it runs it and sets window.ArchscapeTheme.
// __ARCHSCAPE_THEME_MANUAL__ stops the automatic init so each test can call init() itself.
async function load({ auto = false } = {}) {
  vi.resetModules();
  window.__ARCHSCAPE_THEME_MANUAL__ = !auto;
  await import("../archscape/login/resources/js/theme.js?" + Math.random());
  return window.ArchscapeTheme;
}

function mockMatchMedia(matches) {
  const listeners = new Set();
  const query = {
    matches,
    addEventListener: (_type, fn) => listeners.add(fn),
    removeEventListener: (_type, fn) => listeners.delete(fn),
  };
  window.matchMedia = vi.fn(() => query);
  return {
    query,
    change(next) {
      query.matches = next;
      listeners.forEach((fn) => fn({ matches: next }));
    },
  };
}

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
    data,
  };
}

const blockedStorage = {
  getItem() {
    throw new Error("SecurityError");
  },
  setItem() {
    throw new Error("QuotaExceededError");
  },
};

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = "";
  document.documentElement.style.colorScheme = "";
  document.body.innerHTML = "";
});

afterEach(() => {
  delete window.matchMedia;
  delete window.ArchscapeTheme;
  delete window.__ARCHSCAPE_THEME_MANUAL__;
});

describe("pure helpers", () => {
  it("reads only valid stored choices", async () => {
    const { readStored } = await load();
    expect(readStored(memoryStorage({ theme: "dark" }))).toBe("dark");
    expect(readStored(memoryStorage({ theme: "light" }))).toBe("light");
    expect(readStored(memoryStorage({ theme: "purple" }))).toBeNull();
    expect(readStored(memoryStorage())).toBeNull();
    expect(readStored(null)).toBeNull();
    expect(readStored(blockedStorage)).toBeNull();
  });

  it("reports whether a choice could be saved", async () => {
    const { writeStored } = await load();
    const storage = memoryStorage();
    expect(writeStored(storage, "dark")).toBe(true);
    expect(storage.data.theme).toBe("dark");
    expect(writeStored(blockedStorage, "dark")).toBe(false);
  });

  it("prefers a stored choice over the OS preference", async () => {
    const { resolveTheme } = await load();
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
  });

  it("applies the class, the color scheme and the toggle state", async () => {
    const { applyTheme } = await load();
    document.body.innerHTML = '<button id="kc-theme-toggle" aria-pressed="false"></button>';
    applyTheme(document, "dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(document.getElementById("kc-theme-toggle").getAttribute("aria-pressed")).toBe("true");
    applyTheme(document, "light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.getElementById("kc-theme-toggle").getAttribute("aria-pressed")).toBe("false");
  });

  it("toggles and saves the opposite mode", async () => {
    const { toggleTheme } = await load();
    const storage = memoryStorage();
    expect(toggleTheme(document, storage)).toBe("dark");
    expect(storage.data.theme).toBe("dark");
    expect(toggleTheme(document, storage)).toBe("light");
    expect(storage.data.theme).toBe("light");
  });
});

describe("init", () => {
  it("runs on load and follows the OS without a stored choice", async () => {
    mockMatchMedia(true);
    await load({ auto: true });
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("works without matchMedia (old browsers)", async () => {
    const { init } = await load();
    init(document, window);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("follows OS changes only until the user picks a mode", async () => {
    const media = mockMatchMedia(false);
    const { init } = await load();
    init(document, window);
    media.change(true);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    media.change(false);
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    // Once a mode is stored, OS changes no longer apply.
    localStorage.setItem("theme", "light");
    media.change(true);
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("wires the toggle button, once, and saves the choice", async () => {
    mockMatchMedia(false);
    document.body.innerHTML = '<button id="kc-theme-toggle" aria-pressed="false"></button>';
    const { init } = await load();
    init(document, window);
    init(document, window); // a second init must not double-bind the click
    const toggle = document.getElementById("kc-theme-toggle");

    toggle.click();
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(localStorage.getItem("theme")).toBe("dark");

    toggle.click();
    expect(localStorage.getItem("theme")).toBe("light");
  });

  it("picks up a change made in another tab (the account console)", async () => {
    mockMatchMedia(false);
    const { init } = await load();
    init(document, window);
    localStorage.setItem("theme", "dark");
    window.dispatchEvent(new StorageEvent("storage", { key: "theme" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    window.dispatchEvent(new StorageEvent("storage", { key: "unrelated" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
