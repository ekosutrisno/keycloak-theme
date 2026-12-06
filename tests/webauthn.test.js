// @vitest-environment node
//
// The passkey pages load Keycloak's own scripts (webauthnRegister.js, webauthnAuthenticate.js)
// from the base theme, so they change with each Keycloak release. Archscape's templates must
// still hold every element those scripts fill in, and pass every input they read: 26.8 added an
// authenticatorAttachment field, and a template without it failed every passkey registration
// with "Cannot set properties of null (setting 'value')".
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const ROOT = join(import.meta.dirname, "..");
const BASE_JAR = join(ROOT, "../lib/lib/main/org.keycloak.keycloak-themes-26.8.2.jar");

const fromJar = (path) => execFileSync("unzip", ["-p", BASE_JAR, path], { encoding: "utf8" });
const template = (name) => readFileSync(join(ROOT, `archscape/login/${name}.ftl`), "utf8");

/** Element ids the script looks up, and the `input.x` fields it reads. */
function needs(script) {
  // A lookup the script guards with `if (...)` (rememberMe) is optional.
  const optional = new Set(["rememberMe"]);
  const ids = [...script.matchAll(/getElementById\(["'](\w+)["']\)/g)]
    .map((m) => m[1])
    .filter((id) => !optional.has(id));
  const inputs = [...script.matchAll(/\binput\.(\w+)/g)].map((m) => m[1]);
  return { ids: [...new Set(ids)], inputs: [...new Set(inputs)] };
}

describe.skipIf(!existsSync(BASE_JAR))("passkey templates match Keycloak's scripts", () => {
  it.each([
    // allowCredentials and additionalOptions are filled in by the script itself.
    ["webauthn-register", "webauthnRegister", []],
    ["webauthn-authenticate", "webauthnAuthenticate", ["allowCredentials", "additionalOptions"]],
    // The sign-in pages' passkey button (passkeys.ftl) drives both scripts with one set of inputs.
    ["passkeys", "webauthnAuthenticate", ["allowCredentials", "additionalOptions", "errmsg"]],
    ["passkeys", "passkeysConditionalAuth", ["errmsg"]],
  ])("%s holds what %s.js needs", (page, script, filledByScript) => {
    const ftl = template(page);
    const { ids, inputs } = needs(fromJar(`theme/base/login/resources/js/${script}.js`));
    expect(ids.filter((id) => !ftl.includes(`id="${id}"`))).toEqual([]);
    const missing = inputs.filter(
      (name) => !filledByScript.includes(name) && !new RegExp(`\\b${name}\\s*:`).test(ftl),
    );
    expect(missing).toEqual([]);
  });

  it("writes the script's inputs as JavaScript literals, not hand-quoted strings", () => {
    for (const page of ["webauthn-register", "webauthn-authenticate", "passkeys"]) {
      const ftl = template(page);
      expect(ftl).toContain('<#outputformat "JavaScript">');
      expect(ftl).not.toMatch(/:\s*'\$\{/);
    }
  });
});
