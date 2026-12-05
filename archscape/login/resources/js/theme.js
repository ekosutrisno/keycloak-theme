/*
  Light/dark mode for the login pages, shared with the Archscape account console: the choice
  is stored in localStorage under "theme" ("light" | "dark"). Without a stored choice the
  page follows the operating system.

  template.ftl loads this as a classic (blocking) script in <head>, so `.dark` is on <html>
  before the first paint and there is no flash. It also exposes window.ArchscapeTheme so the
  logic can be unit tested (tests/theme.test.js).
*/
(function (global) {
  "use strict";

  var KEY = "theme";
  var TOGGLE_ID = "kc-theme-toggle";

  /** The stored choice, or null when there is none (or storage is blocked). */
  function readStored(storage) {
    try {
      var value = storage && storage.getItem(KEY);
      return value === "dark" || value === "light" ? value : null;
    } catch {
      return null;
    }
  }

  /** Saves the choice; returns false when storage is blocked (private mode). */
  function writeStored(storage, theme) {
    try {
      storage.setItem(KEY, theme);
      return true;
    } catch {
      return false;
    }
  }

  /** "dark" or "light": a stored choice wins, otherwise the OS preference. */
  function resolveTheme(stored, prefersDark) {
    if (stored === "dark" || stored === "light") return stored;
    return prefersDark ? "dark" : "light";
  }

  /** Puts `.dark` on <html> and syncs the toggle's pressed state. */
  function applyTheme(doc, theme) {
    var dark = theme === "dark";
    doc.documentElement.classList.toggle("dark", dark);
    doc.documentElement.style.colorScheme = dark ? "dark" : "light";
    var toggle = doc.getElementById(TOGGLE_ID);
    if (toggle) toggle.setAttribute("aria-pressed", String(dark));
    return theme;
  }

  /** The opposite of the current mode, saved and applied. */
  function toggleTheme(doc, storage) {
    var next = doc.documentElement.classList.contains("dark") ? "light" : "dark";
    writeStored(storage, next);
    return applyTheme(doc, next);
  }

  function init(doc, win) {
    var storage = null;
    try {
      storage = win.localStorage;
    } catch {
      storage = null;
    }
    var query = win.matchMedia ? win.matchMedia("(prefers-color-scheme: dark)") : null;
    var current = function () {
      return resolveTheme(readStored(storage), !!(query && query.matches));
    };

    applyTheme(doc, current());

    if (query) {
      var onChange = function () {
        // Only follow the OS while the user hasn't picked a mode.
        if (!readStored(storage)) applyTheme(doc, current());
      };
      if (query.addEventListener) query.addEventListener("change", onChange);
      else if (query.addListener) query.addListener(onChange);
    }

    // The account console (another tab) changed the setting.
    win.addEventListener("storage", function (event) {
      if (event.key === KEY) applyTheme(doc, current());
    });

    var wire = function () {
      var toggle = doc.getElementById(TOGGLE_ID);
      if (!toggle || toggle.dataset.archscapeBound) return;
      toggle.dataset.archscapeBound = "true";
      applyTheme(doc, current());
      toggle.addEventListener("click", function () {
        toggleTheme(doc, storage);
      });
    };
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", wire);
    else wire();
  }

  var api = {
    KEY: KEY,
    readStored: readStored,
    writeStored: writeStored,
    resolveTheme: resolveTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    init: init,
  };
  global.ArchscapeTheme = api;

  if (global.document && !global.__ARCHSCAPE_THEME_MANUAL__) init(global.document, global);
})(typeof window !== "undefined" ? window : globalThis);
