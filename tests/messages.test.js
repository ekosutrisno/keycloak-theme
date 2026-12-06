// @vitest-environment node
//
// Archscape's message files, checked against the Keycloak messages they sit on top of.
//
// The account console reads its messages raw, through i18next: placeholders are {{name}}, and an
// apostrophe is a plain '. Keycloak resolves each key from Archscape, then keycloak.v3, then base,
// and base (the old console) still writes MessageFormat ({0}, ''), so a key Archscape and v3 both
// leave out can show "{0} recovery codes used". These tests rebuild that chain the way the server
// does, from the Keycloak jars next to the theme, and check what the console would show.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterAll, describe, expect, it } from "vite-plus/test";
import { parseProperties as parse } from "./properties.js";

const ROOT = join(import.meta.dirname, "..");
const MESSAGES = join(ROOT, "archscape/account/messages");
const SOURCE = join(ROOT, "account-ui/src");
const JARS = join(ROOT, "../lib/lib/main");
const V3_JAR = join(JARS, "org.keycloak.keycloak-account-ui-26.8.2.jar");
const BASE_JAR = join(JARS, "org.keycloak.keycloak-themes-26.8.2.jar");
const haveJars = existsSync(V3_JAR) && existsSync(BASE_JAR);

// Each jar is unpacked once (its message files only), rather than once per file read.
const unpacked = haveJars ? mkdtempSync(join(tmpdir(), "archscape-messages-")) : "";
if (haveJars) {
  for (const jar of [BASE_JAR, V3_JAR]) {
    execFileSync("unzip", ["-qo", jar, "theme/*/messages/*", "-d", unpacked]);
  }
}
afterAll(() => {
  if (unpacked) rmSync(unpacked, { recursive: true, force: true });
});

function fromJar(path) {
  const file = join(unpacked, path);
  return existsSync(file) ? parse(readFileSync(file, "utf8")) : {};
}

/** What the server sends for one message file: base, then keycloak.v3, then Archscape. */
function effective(file) {
  return {
    ...fromJar(`theme/base/account/messages/${file}`),
    ...fromJar(`theme/keycloak.v3/account/messages/${file}`),
    ...parse(readFileSync(join(MESSAGES, file), "utf8")),
  };
}

const placeholders = (value) =>
  new Set([...value.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]));
const OLD_STYLE = /(?<![{$])\{\d+\}(?!\})|''/;

/** Messages the console can show: its own, its toasts, and the server's profile/credential errors. */
const REACHABLE =
  /^(archscape|error-|missing|invalidEmail|invalidUser|readOnly|updateReadOnly|credential|issuedCredential|accountUpdated|federatedIdentity|identityProviderNotFound|notSetUp|removeCred|stopUsingCred|signedOutSession|recovery-codes)/;

/** Every t("key", { ... }) and <Trans i18nKey="key" values={{ ... }}> in the console, with its params. */
function paramsByKey() {
  const byKey = {};
  const files = readdirSync(SOURCE, { recursive: true }).filter(
    (f) => /\.tsx?$/.test(f) && !f.includes("__tests__"),
  );
  for (const file of files) {
    const source = readFileSync(join(SOURCE, file), "utf8");
    const calls = [
      ...source.matchAll(/\bt\(\s*"([\w.-]+)",\s*\{([^}]*)\}/g),
      ...source.matchAll(/i18nKey="([\w.-]+)"\s*values=\{\{([^}]*)\}/g),
    ];
    for (const [, key, body] of calls) {
      const names = [...body.matchAll(/(\w+)\s*(?=[:,]|\s*$)/g)].map((m) => m[1]);
      byKey[key] ??= new Set();
      for (const name of names) byKey[key].add(name);
    }
  }
  return byKey;
}

describe.skipIf(!haveJars)("account console messages, as the server resolves them", () => {
  const files = readdirSync(MESSAGES).filter((f) => f.endsWith(".properties"));
  const english = effective("messages_en.properties");
  const passed = paramsByKey();

  it("finds the console's parameterised messages", () => {
    expect(passed.signedOutSession).toEqual(new Set(["browser", "os"]));
    expect(passed.notSetUp).toEqual(new Set(["name"]));
    expect(passed.credentialCreatedAt).toEqual(new Set(["date"]));
  });

  for (const file of files) {
    describe(basename(file), () => {
      const messages = effective(file);

      it("has no MessageFormat placeholders or doubled apostrophes the console can show", () => {
        const bad = Object.entries(messages)
          .filter(([key, value]) => REACHABLE.test(key) && OLD_STYLE.test(value))
          .map(([key, value]) => `${key}=${value}`);
        expect(bad).toEqual([]);
      });

      it("only uses placeholders the console passes", () => {
        const bad = Object.entries(passed).flatMap(([key, names]) => {
          const value = messages[key] ?? english[key];
          if (value === undefined) return [`${key} is missing`];
          const unfilled = [...placeholders(value)].filter((name) => !names.has(name));
          return unfilled.length ? [`${key}=${value}`] : [];
        });
        expect(bad).toEqual([]);
      });
    });
  }
});

// Login and email pages read Keycloak's base messages, which follow each Keycloak release (26.8
// dropped the "{0}" from webauthn-error-registration, for example). A full copy here goes stale and
// shows unfilled placeholders, old wording or worse, so Archscape keeps only its own keys and the few
// overrides below. Chinese is the exception: Keycloak ships zh_Hans/zh_Hant, Archscape zh_CN/zh_TW, so
// those files mirror Keycloak's current text instead of being trimmed.
/** Labels for the two-factor (webauthn) and passwordless passkeys, shared by login and account. */
const PASSKEY_LABELS = [
  "webauthn-display-name",
  "webauthn-help-text",
  "webauthn-passwordless-display-name",
  "webauthn-passwordless-help-text",
];
const OVERRIDES = {
  // The buttons draw their own arrow, so the labels drop Keycloak's « and ».
  all: ["backToLogin", "backToApplication", "proceedWithAction"],
  // Archscape's own English wording, and names that tell the two passkey types apart.
  en: ["termsText", "emailUpdateConfirmationBodyHtml", ...PASSKEY_LABELS],
  // Keycloak leaves the one-time code label in English.
  de: ["loginOtpOneTime"],
  // Plus the authenticator setup heading, which Keycloak words as "Penyiapan Autentikator Seluler".
  id: [...PASSKEY_LABELS, "loginTotpTitle"],
};
/**
 * Keycloak's Indonesian says "surel", "log masuk"/"log keluar" and "peranti", and keeps « », where
 * people say "email", "masuk"/"keluar" and "perangkat". Archscape may override a key while
 * Keycloak's text still has one of these; once Keycloak changes it, the override goes.
 */
const STIFF_INDONESIAN = /surel|log (masuk|keluar)|peranti|[«»]/i;
const CHINESE = {
  "messages_zh_CN.properties": "messages_zh_Hans.properties",
  "messages_zh_TW.properties": "messages_zh_Hant.properties",
};

describe.skipIf(!haveJars)("login and email messages stay in step with Keycloak", () => {
  for (const kind of ["login", "email"]) {
    const dir = join(ROOT, `archscape/${kind}/messages`);
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".properties"))) {
      it(`${kind}/${file} only overrides what Archscape means to change`, () => {
        const base = fromJar(`theme/base/${kind}/messages/${CHINESE[file] ?? file}`);
        const own = parse(readFileSync(join(dir, file), "utf8"));
        const allowed = new Set([
          ...OVERRIDES.all,
          ...(OVERRIDES[file.replace(/^messages_|\.properties$/g, "")] ?? []),
        ]);
        const everyday = (key) =>
          file === "messages_id.properties" && STIFF_INDONESIAN.test(base[key]);
        const stale = Object.entries(own)
          .filter(([key]) => key in base && !allowed.has(key) && !everyday(key))
          .filter(([key, value]) => !(file in CHINESE && value === base[key]))
          .map(([key]) => key);
        expect(stale).toEqual([]);
      });
    }
  }

  it("names the two passkey types differently, the same on the login pages and in the console", () => {
    const read = (kind) =>
      parse(readFileSync(join(ROOT, `archscape/${kind}/messages/messages_en.properties`), "utf8"));
    const login = read("login");
    const account = read("account");
    for (const key of PASSKEY_LABELS) expect(login[key], key).toBe(account[key]);
    expect(login["webauthn-display-name"]).not.toBe(login["webauthn-passwordless-display-name"]);
  });

  it("writes Indonesian in everyday words, the same passkey names on login and in the console", () => {
    const read = (kind) =>
      parse(readFileSync(join(ROOT, `archscape/${kind}/messages/messages_id.properties`), "utf8"));
    const own = { ...read("login"), ...read("email"), ...read("account") };
    expect(Object.entries(own).filter(([, value]) => STIFF_INDONESIAN.test(value))).toEqual([]);
    for (const key of PASSKEY_LABELS) expect(read("login")[key], key).toBe(read("account")[key]);
  });

  it("keeps Archscape's English labels without Keycloak's arrows", () => {
    const own = parse(
      readFileSync(join(ROOT, "archscape/login/messages/messages_en.properties"), "utf8"),
    );
    expect(own.backToLogin).toBe("Back to Login");
  });
});
