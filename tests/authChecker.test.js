import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

const MODULE = "../archscape/login/resources/js/authChecker.js";

function clearCookies() {
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (name) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  }
}

// authChecker.js reads the session cookie when it is imported,
// so set cookies first, then import a fresh copy.
async function load() {
  vi.resetModules();
  return import(MODULE);
}

describe("authChecker", () => {
  let location;

  beforeEach(() => {
    vi.useFakeTimers();
    clearCookies();
    location = { href: "http://localhost/start", reload: vi.fn() };
    vi.stubGlobal("location", location);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    clearCookies();
  });

  describe("startSessionPolling", () => {
    it("does nothing when the page already had a session", async () => {
      document.cookie = "KEYCLOAK_SESSION=abc";
      const { startSessionPolling } = await load();

      startSessionPolling("http://localhost/redirect");
      await vi.advanceTimersByTimeAsync(10_000);

      expect(location.href).toBe("http://localhost/start");
    });

    it("redirects once a session appears in another tab", async () => {
      const { startSessionPolling } = await load();
      startSessionPolling("http://localhost/redirect");

      await vi.advanceTimersByTimeAsync(2000);
      expect(location.href).toBe("http://localhost/start");

      document.cookie = "KEYCLOAK_SESSION=new-session";
      await vi.advanceTimersByTimeAsync(2000);
      expect(location.href).toBe("http://localhost/redirect");
    });

    it("stops polling when a form is submitted", async () => {
      document.body.innerHTML = '<form id="f"></form>';
      const { startSessionPolling } = await load();
      startSessionPolling("http://localhost/redirect");

      document.getElementById("f")?.dispatchEvent(new Event("submit"));
      document.cookie = "KEYCLOAK_SESSION=new-session";
      await vi.advanceTimersByTimeAsync(10_000);

      expect(location.href).toBe("http://localhost/start");
    });
  });

  describe("checkAuthSession", () => {
    it("reloads when the auth session cookie changed", async () => {
      document.cookie = 'KC_AUTH_SESSION_HASH="other-hash"';
      const { checkAuthSession } = await load();

      checkAuthSession("page-hash");
      await vi.advanceTimersByTimeAsync(1000);

      expect(location.reload).toHaveBeenCalledOnce();
    });

    it("does not reload when the hash matches", async () => {
      document.cookie = "KC_AUTH_SESSION_HASH=page-hash";
      const { checkAuthSession } = await load();

      checkAuthSession("page-hash");
      await vi.advanceTimersByTimeAsync(1000);

      expect(location.reload).not.toHaveBeenCalled();
    });

    it("does not reload when there is no auth session cookie", async () => {
      const { checkAuthSession } = await load();

      checkAuthSession("page-hash");
      await vi.advanceTimersByTimeAsync(1000);

      expect(location.reload).not.toHaveBeenCalled();
    });
  });

  describe("checkCookiesAndSetTimer (legacy)", () => {
    it("redirects to the login restart URL once a session appears", async () => {
      const { checkCookiesAndSetTimer } = await load();
      checkCookiesAndSetTimer("http://localhost/restart");

      document.cookie = "KEYCLOAK_SESSION=new-session";
      await vi.advanceTimersByTimeAsync(2000);

      expect(location.href).toBe("http://localhost/restart");
    });
  });
});
