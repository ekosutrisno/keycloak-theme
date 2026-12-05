// @vitest-environment node
//
// Archscape's login theme inherits base, not keycloak.v2. A page Keycloak ships only in
// keycloak.v2 (the "Issue to wallet" offer page, wallet sign-in) is therefore missing unless
// Archscape draws it, and Keycloak answers that page with an internal server error.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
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

// HTML escaping does not protect a value inside an inline event handler: the browser decodes
// the attribute before it runs the script, so an escaped quote ends the string. Only numbers
// and Keycloak's own credential ids may go there; anything else belongs in a form value or a
// data attribute.
const SAFE_IN_HANDLER = [/^\$\{[\w.]+\?index\}$/, /^\$\{otpCredential\.id\}$/];

describe("login templates' inline handlers", () => {
  it("interpolate no free-form values", () => {
    const dir = join(ROOT, "archscape/login");
    const unsafe = [];
    for (const file of readdirSync(dir).filter((name) => name.endsWith(".ftl"))) {
      const source = readFileSync(join(dir, file), "utf8");
      for (const [, handler] of source.matchAll(/\son[a-z]+="([^"]*)"/g)) {
        for (const [value] of handler.matchAll(/\$\{[^}]*\}/g)) {
          if (!SAFE_IN_HANDLER.some((safe) => safe.test(value))) unsafe.push(`${file}: ${value}`);
        }
      }
    }
    expect(unsafe).toEqual([]);
  });
});
