// @vitest-environment node
//
// Archscape's login theme inherits base, not keycloak.v2. A page Keycloak ships only in
// keycloak.v2 (the "Issue to wallet" offer page, wallet sign-in) is therefore missing unless
// Archscape draws it, and Keycloak answers that page with an internal server error.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const ROOT = join(import.meta.dirname, "..");
const BASE_JAR = join(ROOT, "../lib/lib/main/org.keycloak.keycloak-themes-26.8.2.jar");

/** keycloak.v2's macro libraries: only its own pages import them, so they are not pages. */
const V2_MACROS = [
  "buttons",
  "divider",
  "field",
  "password-validation",
  "qr-code",
  "social-providers",
];

function loginTemplates(theme) {
  const listing = execFileSync("unzip", ["-Z1", BASE_JAR], { encoding: "utf8" });
  const prefix = `theme/${theme}/login/`;
  return listing
    .split("\n")
    .filter((path) => path.startsWith(prefix) && /^[^/]+\.ftl$/.test(path.slice(prefix.length)))
    .map((path) => path.slice(prefix.length, -".ftl".length));
}

describe.skipIf(!existsSync(BASE_JAR))("login templates", () => {
  it("draws every page Keycloak ships only in keycloak.v2", () => {
    const base = new Set(loginTemplates("base"));
    const v2Pages = loginTemplates("keycloak.v2").filter(
      (name) => !base.has(name) && !V2_MACROS.includes(name),
    );
    expect(v2Pages).toContain("oid4vc-credential-offer");
    const missing = v2Pages.filter(
      (name) => !existsSync(join(ROOT, `archscape/login/${name}.ftl`)),
    );
    expect(missing).toEqual([]);
  });
});
