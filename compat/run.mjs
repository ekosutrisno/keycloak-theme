// Smoke tests for the Archscape theme on every Keycloak in compose.yaml.
//
//   docker compose -f compat/compose.yaml up -d
//   node compat/run.mjs              # every version that answers
//   node compat/run.mjs 26.0 26.8    # only these
//
// Each version gets the same flows, driven over HTTP the way a browser submits the forms:
// sign-in pages in four languages, errors, registration, password reset and its email,
// consent, sign-out, OTP with a device picker, page expired, authenticator and passkey setup,
// password and profile updates, email verification and its email, the device flow, passkey
// sign-in (where the release has it) and the account console. Every page must render with
// the theme and load every stylesheet and script it asks for, and the server log must show no
// template errors. Exits non-zero if anything fails.
import { execFileSync } from "node:child_process";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const HERE = dirname(fileURLToPath(import.meta.url));
const COMPOSE = join(HERE, "compose.yaml");
const REALM = "archscape-compat";
const CLIENT = "compat-app";
const CALLBACK = "http://localhost:1/callback";
const PASSWORD = "qapass";
const MAILPIT = "http://localhost:18025";
const VERSIONS = [
  { name: "26.0", service: "kc-26-0", port: 18260 },
  { name: "26.2", service: "kc-26-2", port: 18262 },
  { name: "26.4", service: "kc-26-4", port: 18264 },
  { name: "26.6", service: "kc-26-6", port: 18266 },
  { name: "26.7", service: "kc-26-7", port: 18267 },
  { name: "26.8", service: "kc-26-8", port: 18268 },
];
const OTP_SECRETS = { Phone: "compatPhoneSecret0001", Laptop: "compatLaptopSecret002" };

/** RFC 6238 code for a Keycloak OTP secret (Keycloak keys HMAC with the secret's own bytes). */
function totp(secret, at = Date.now()) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(at / 30000)));
  const h = createHmac("sha1", Buffer.from(secret, "utf8")).update(counter).digest();
  const o = h[h.length - 1] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1000000).padStart(6, "0");
}

/** A cookie-keeping client that follows redirects until it reaches a page or the app's callback. */
class Browser {
  constructor(base) {
    this.base = base;
    this.cookies = new Map();
  }

  async request(url, init = {}) {
    let target = new URL(url, this.base).href;
    let options = { ...init };
    for (let hop = 0; hop < 15; hop++) {
      if (target.startsWith(CALLBACK)) return { callback: new URL(target) };
      const headers = {
        ...options.headers,
        cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; "),
      };
      const res = await fetch(target, { ...options, headers, redirect: "manual" });
      for (const line of res.headers.getSetCookie()) {
        const [pair] = line.split(";");
        const i = pair.indexOf("=");
        const value = pair.slice(i + 1);
        if (/max-age=0|expires=thu, 01 jan 1970/i.test(line) || value === "")
          this.cookies.delete(pair.slice(0, i));
        else this.cookies.set(pair.slice(0, i), value);
      }
      if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
        target = new URL(res.headers.get("location"), target).href;
        options = {};
        continue;
      }
      const html = await res.text();
      return {
        url: target,
        status: res.status,
        html,
        doc: new JSDOM(html, { url: target }).window.document,
      };
    }
    throw new Error(`too many redirects from ${url}`);
  }

  get(url) {
    return this.request(url);
  }

  /** Submit a form on the page: its own fields (hidden, prefilled, the clicked button) plus `fields`. */
  submit(page, selector, fields = {}, button) {
    const form = page.doc.querySelector(selector);
    if (!form) throw new Error(`no form ${selector} on ${page.url}`);
    const data = new URLSearchParams();
    for (const el of form.querySelectorAll("input, select, textarea")) {
      if (!el.name || el.disabled) continue;
      if ((el.type === "checkbox" || el.type === "radio") && !el.checked) continue;
      if (el.type === "submit") continue;
      data.set(el.name, el.value ?? "");
    }
    if (button) {
      const b = form.ownerDocument.querySelector(button);
      if (b?.name) data.set(b.name, b.value ?? "");
    }
    for (const [k, v] of Object.entries(fields)) data.set(k, v);
    const action = new URL(form.getAttribute("action") || page.url, page.url).href;
    return this.request(action, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: data.toString(),
    });
  }
}

const authUrl = (base, extra = "") =>
  `${base}/realms/${REALM}/protocol/openid-connect/auth?client_id=${CLIENT}` +
  `&redirect_uri=${encodeURIComponent(CALLBACK)}&response_type=code&scope=openid&state=s&nonce=n${extra}`;

const text = (page) => page.doc?.body?.textContent.replace(/\s+/g, " ").trim() ?? "";

/** Fail unless this is a themed page that rendered without a server or template error. */
function assertThemed(page, what) {
  if (page.callback) throw new Error(`${what}: went straight back to the app`);
  if (page.status !== 200) throw new Error(`${what}: HTTP ${page.status} at ${page.url}`);
  if (
    /FreeMarker|freemarker\.core|An internal server error|Unexpected error when handling authentication request/i.test(
      page.html,
    )
  )
    throw new Error(`${what}: error page — ${text(page).slice(0, 160)}`);
  if (!/\/resources\/[^"']+\/login\/archscape\//.test(page.html))
    throw new Error(`${what}: not rendered with the Archscape login theme`);
}

/** Every stylesheet, script and module import the page asks for must load. */
async function assertAssets(browser, page, what, seen) {
  const urls = new Set();
  for (const el of page.doc.querySelectorAll('link[rel="stylesheet"][href], script[src]'))
    urls.add(new URL(el.getAttribute("href") ?? el.getAttribute("src"), page.url).href);
  for (const el of page.doc.querySelectorAll('script[type="module"]:not([src])'))
    for (const m of el.textContent.matchAll(/(?:import\s[^"']*|import\()\s*["']([^"']+\.js)["']/g))
      urls.add(new URL(m[1], page.url).href);
  for (const url of urls) {
    if (seen.has(url)) continue;
    seen.add(url);
    const res = await fetch(url, { headers: { cookie: "" } });
    if (res.status !== 200)
      throw new Error(`${what}: ${res.status} for ${url.replace(browser.base, "")}`);
  }
}

/** Open the sign-in page and get past username and password, on one page or two. */
async function signIn(browser, username, password = PASSWORD, extra = "") {
  let page = await browser.get(authUrl(browser.base, extra));
  assertThemed(page, "sign-in page");
  if (!page.doc.querySelector("#password")) {
    page = await browser.submit(page, "#kc-form-login", { username });
    assertThemed(page, "password step");
    return { first: page, page: await browser.submit(page, "#kc-form-login", { password }) };
  }
  return {
    first: page,
    page: await browser.submit(page, "#kc-form-login", { username, password }),
  };
}

/** Accept the consent screen if it shows, and expect the app's callback with a code. */
async function finish(browser, page, what) {
  if (!page.callback && page.doc?.querySelector("#kc-oauth")) {
    assertThemed(page, `${what} consent`);
    page = await browser.submit(page, "form", {}, '[name="accept"]');
  }
  if (!page.callback?.searchParams.get("code")) {
    const alert = process.env.DEBUG
      ? text(page)
      : [...(page.doc?.querySelectorAll('[role="alert"], [id^="input-error"]') ?? [])]
          .map((e) => e.textContent.trim())
          .filter(Boolean)
          .join(" / ");
    throw new Error(
      `${what}: no authorization code (${page.url.split("?")[0]}${alert ? ` — "${alert}"` : ""})`,
    );
  }
}

async function latestMail(to, since) {
  for (let i = 0; i < 20; i++) {
    const res = await fetch(
      `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}&limit=1`,
    );
    const msg = (await res.json()).messages?.[0];
    if (msg && new Date(msg.Created).getTime() >= since) {
      return await (await fetch(`${MAILPIT}/api/v1/message/${msg.ID}`)).json();
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`no email to ${to}`);
}

function assertThemedMail(mail, what) {
  if (!mail.HTML?.includes("kc-email-body"))
    throw new Error(`${what}: email not sent with the Archscape layout`);
  if (/\$\{|FreeMarker/.test(mail.HTML))
    throw new Error(`${what}: email has unrendered template text`);
}

async function adminToken(base) {
  const res = await fetch(`${base}/realms/master/protocol/openid-connect/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "password",
      client_id: "admin-cli",
      username: "admin",
      password: "admin",
    }),
  });
  return (await res.json()).access_token;
}

// Earlier runs use up required actions, give consent and add credentials. Put every test user
// back the way the realm file sets them up, so each run starts from the same state.
const REALM_FILE = JSON.parse(
  readFileSync(join(HERE, "realm", "archscape-compat-realm.json"), "utf8"),
);

async function resetUsers(base) {
  const headers = {
    authorization: `Bearer ${await adminToken(base)}`,
    "content-type": "application/json",
  };
  const api = `${base}/admin/realms/${REALM}`;
  // Runs a minute apart would send the same one-time code, which Keycloak refuses the second time.
  const realm = await (await fetch(api, { headers })).json();
  await fetch(api, {
    method: "PUT",
    headers,
    body: JSON.stringify({ ...realm, otpPolicyCodeReusable: true }),
  });
  for (const seed of REALM_FILE.users) {
    const [user] = await (
      await fetch(`${api}/users?exact=true&username=${encodeURIComponent(seed.username)}`, {
        headers,
      })
    ).json();
    if (!user) throw new Error(`test user ${seed.username} missing: recreate the containers`);
    const userApi = `${api}/users/${user.id}`;
    await fetch(userApi, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        ...user,
        requiredActions: seed.requiredActions ?? [],
        emailVerified: seed.emailVerified,
        lastName: seed.lastName,
      }),
    });
    // Users imported with the realm before it listed realmRoles have no roles, so no account access.
    const defaults = await (await fetch(`${api}/roles/default-roles-${REALM}`, { headers })).json();
    await fetch(`${userApi}/role-mappings/realm`, {
      method: "POST",
      headers,
      body: JSON.stringify([defaults]),
    });
    await fetch(`${userApi}/consents/${CLIENT}`, { method: "DELETE", headers });
    await fetch(`${userApi}/logout`, { method: "POST", headers });
    const seeded = new Set((seed.credentials ?? []).map((c) => c.userLabel ?? c.type));
    for (const cred of await (await fetch(`${userApi}/credentials`, { headers })).json())
      if (!seeded.has(cred.userLabel ?? cred.type))
        await fetch(`${userApi}/credentials/${cred.id}`, { method: "DELETE", headers });
  }
}

function tests(base) {
  const seen = new Set();
  const fresh = () => new Browser(base);
  return {
    async "sign-in page renders, with every asset"() {
      const b = fresh();
      const page = await b.get(authUrl(base));
      assertThemed(page, "sign-in page");
      if (!page.doc.querySelector("#kc-form-login #username")) throw new Error("no username field");
      await assertAssets(b, page, "sign-in page", seen);
    },
    async "languages: German, Arabic (RTL), Indonesian"() {
      for (const lang of ["de", "ar", "id"]) {
        const page = await fresh().get(authUrl(base, `&ui_locales=${lang}`));
        assertThemed(page, `${lang} sign-in page`);
        if (page.doc.documentElement.lang !== lang)
          throw new Error(`${lang}: <html lang="${page.doc.documentElement.lang}">`);
      }
      const de = await fresh().get(authUrl(base, "&ui_locales=de"));
      if (!text(de).includes("Anmelden")) throw new Error('de: "Anmelden" not shown');
      const names = [...de.doc.querySelectorAll("#login-select-toggle option")].map((o) =>
        o.textContent.trim(),
      );
      if (names.some((n) => /^[a-z]{2}(-[A-Z]{2})?$/.test(n)))
        throw new Error(`language menu shows a bare code: ${names.join(", ")}`);
      const ar = await fresh().get(authUrl(base, "&ui_locales=ar"));
      if (ar.doc.documentElement.dir !== "rtl")
        throw new Error(`ar: dir="${ar.doc.documentElement.dir}"`);
      // Archscape's Indonesian sits on top of Keycloak's, which not every 26.x release ships.
      const id = await fresh().get(authUrl(base, "&ui_locales=id"));
      if (!text(id).includes("Nama pengguna atau email"))
        throw new Error("id: Archscape's Indonesian not shown");
      if (!text(id).includes("Masuk ke akun Anda"))
        return "Keycloak ships no Indonesian in this release: only Archscape's own strings are translated";
    },
    async "wrong password shows the error"() {
      const { page } = await signIn(fresh(), "compat.user", "wrong-password");
      assertThemed(page, "wrong password");
      if (!text(page).includes("Invalid username or password")) throw new Error("no error message");
    },
    async "registration page"() {
      const b = fresh();
      const login = await b.get(authUrl(base));
      const link = login.doc.querySelector('a[href*="/login-actions/registration"]');
      if (!link) throw new Error("no Register link");
      const page = await b.get(new URL(link.getAttribute("href"), login.url).href);
      assertThemed(page, "registration");
      for (const id of [
        "#kc-register-form",
        "#username",
        "#email",
        "#password",
        "#password-confirm",
      ])
        if (!page.doc.querySelector(id)) throw new Error(`no ${id}`);
      await assertAssets(b, page, "registration", seen);
    },
    async "forgot password, and its email"() {
      const b = fresh();
      let page = await b.get(authUrl(base));
      if (!page.doc.querySelector('a[href*="reset-credentials"]')) {
        page = await b.submit(page, "#kc-form-login", { username: "compat.reset" });
      }
      const link = page.doc.querySelector('a[href*="reset-credentials"]');
      if (!link) throw new Error("no Forgot Password link");
      page = await b.get(new URL(link.getAttribute("href"), page.url).href);
      assertThemed(page, "forgot password");
      const since = Date.now() - 1000;
      page = await b.submit(page, "#kc-reset-password-form", { username: "compat.reset" });
      assertThemed(page, "reset email sent");
      assertThemedMail(await latestMail("compat.reset@example.com", since), "reset email");
    },
    async "consent, then sign-out confirmation"() {
      const b = fresh();
      const { page } = await signIn(b, "compat.user");
      assertThemed(page, "consent");
      if (!page.doc.querySelector("#kc-oauth")) throw new Error("no consent screen");
      await finish(b, page, "consent");
      let out = await b.get(`${base}/realms/${REALM}/protocol/openid-connect/logout`);
      assertThemed(out, "sign-out confirmation");
      if (!out.doc.querySelector("#kc-logout")) throw new Error("no sign-out button");
      out = await b.submit(out, "form", {}, "#kc-logout");
      assertThemed(out, "signed out");
    },
    async "OTP: device picker, then the second device's code"() {
      const b = fresh();
      const { first, page } = await signIn(b, "compat.otp");
      assertThemed(page, "OTP page");
      const radios = [
        ...page.doc.querySelectorAll('input[type="radio"][name="selectedCredentialId"]'),
      ];
      if (radios.length !== 2) throw new Error(`${radios.length} devices listed, expected 2`);
      if (radios.filter((r) => r.checked).length !== 1) throw new Error("no device preselected");
      await assertAssets(b, page, "OTP page", seen);
      const laptop = radios.find((r) => r.closest("label")?.textContent.includes("Laptop"));
      // A stale form sent again: Keycloak answers with the page-expired screen.
      const expired = await b.submit(first, "#kc-form-login", {
        username: "compat.otp",
        password: PASSWORD,
      });
      assertThemed(expired, "page expired");
      if (
        !expired.doc.querySelector("#loginRestartLink") ||
        !expired.doc.querySelector("#loginContinueLink")
      )
        throw new Error("page expired has no restart / continue buttons");
      const otp = await b.get(expired.doc.querySelector("#loginContinueLink").getAttribute("href"));
      assertThemed(otp, "OTP page again");
      const wrong = await b.submit(otp, "#kc-otp-login-form", {
        selectedCredentialId: laptop.value,
        otp: "000000",
      });
      assertThemed(wrong, "wrong OTP");
      if (
        wrong.doc.querySelector('input[name="selectedCredentialId"]:checked')?.value !==
        laptop.value
      )
        throw new Error("chosen device lost after a wrong code");
      const done = await b.submit(wrong, "#kc-otp-login-form", {
        selectedCredentialId: laptop.value,
        otp: totp(OTP_SECRETS.Laptop),
      });
      await finish(b, done, "OTP sign-in");
    },
    async "authenticator setup (QR and manual key)"() {
      const b = fresh();
      const { page } = await signIn(b, "compat.totpsetup");
      assertThemed(page, "authenticator setup");
      if (!page.doc.querySelector("#kc-totp-secret-qr-code")) throw new Error("no QR code");
      const manual = await b.get(
        new URL(page.doc.querySelector("#mode-manual").getAttribute("href"), page.url).href,
      );
      assertThemed(manual, "manual key");
      if (!manual.doc.querySelector("#kc-totp-secret-key")) throw new Error("no manual key");
      const secret = manual.doc.querySelector("#totpSecret").value;
      const done = await b.submit(
        manual,
        "#kc-totp-settings-form",
        { totp: totp(secret), userLabel: "Compat phone" },
        "#saveTOTPBtn",
      );
      await finish(b, done, "authenticator setup");
    },
    async "passkey registration page and its scripts"() {
      const b = fresh();
      const { page } = await signIn(b, "compat.passkey");
      assertThemed(page, "passkey registration");
      for (const id of [
        "#registerWebAuthn",
        "#register",
        "#clientDataJSON",
        "#attestationObject",
        "#publicKeyCredentialId",
        "#authenticatorLabel",
        "#transports",
        "#error",
      ])
        if (!page.doc.querySelector(id)) throw new Error(`no ${id}`);
      await assertAssets(b, page, "passkey registration", seen);
    },
    async "update password"() {
      const b = fresh();
      const { page } = await signIn(b, "compat.pwchange");
      assertThemed(page, "update password");
      const done = await b.submit(page, "form", {
        "password-new": PASSWORD,
        "password-confirm": PASSWORD,
      });
      await finish(b, done, "update password");
    },
    async "update profile"() {
      const b = fresh();
      const { page } = await signIn(b, "compat.profile");
      assertThemed(page, "update profile");
      if (!page.doc.querySelector("#kc-update-profile-form")) throw new Error("no profile form");
      await assertAssets(b, page, "update profile", seen);
      const done = await b.submit(page, "#kc-update-profile-form", { lastName: "Profile" });
      await finish(b, done, "update profile");
    },
    async "email verification, and its email"() {
      const since = Date.now() - 1000;
      const { page } = await signIn(fresh(), "compat.verify");
      assertThemed(page, "verify email");
      assertThemedMail(await latestMail("compat.verify@example.com", since), "verification email");
    },
    async "device flow: user code page"() {
      const res = await fetch(`${base}/realms/${REALM}/protocol/openid-connect/auth/device`, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ client_id: CLIENT }),
      });
      const grant = await res.json();
      if (!grant.user_code) throw new Error(`no device grant: ${JSON.stringify(grant)}`);
      const b = fresh();
      const page = await b.get(grant.verification_uri);
      assertThemed(page, "device code page");
      if (!page.doc.querySelector("#kc-user-verify-device-user-code-form #device-user-code"))
        throw new Error("no code field");
      // Typed codes are checked by Keycloak itself (same form as its base template); the link with
      // the code filled in must lead to sign-in.
      const next = await b.get(grant.verification_uri_complete);
      assertThemed(next, "device sign-in");
      if (!next.doc.querySelector("#kc-form-login")) throw new Error("device code not accepted");
    },
    async "passkey sign-in button (where the release has passkeys)"() {
      const token = await adminToken(base);
      const auth = { authorization: `Bearer ${token}`, "content-type": "application/json" };
      const realmUrl = `${base}/admin/realms/${REALM}`;
      const realm = await (await fetch(realmUrl, { headers: auth })).json();
      await fetch(realmUrl, {
        method: "PUT",
        headers: auth,
        body: JSON.stringify({ ...realm, webAuthnPolicyPasswordlessPasskeysEnabled: true }),
      });
      const updated = await (await fetch(realmUrl, { headers: auth })).json();
      if (updated.webAuthnPolicyPasswordlessPasskeysEnabled !== true)
        return "skipped: this release has no passkeys setting";
      try {
        const b = fresh();
        const page = await b.get(authUrl(base));
        assertThemed(page, "sign-in page with passkeys");
        if (!page.doc.querySelector("#authenticateWebAuthnButton"))
          throw new Error("no Sign in with Passkey button");
        if (
          !/username webauthn/.test(
            page.doc.querySelector("#username")?.getAttribute("autocomplete") ?? "",
          )
        )
          throw new Error("username field offers no passkey autofill");
        await assertAssets(b, page, "sign-in page with passkeys", seen);
      } finally {
        await fetch(realmUrl, {
          method: "PUT",
          headers: auth,
          body: JSON.stringify({ ...realm, webAuthnPolicyPasswordlessPasskeysEnabled: false }),
        });
      }
    },
    async "account console: page, bundle and messages"() {
      // Older releases sign in before serving the console page; newer ones let the app do it.
      const b = fresh();
      let page = await b.get(`${base}/realms/${REALM}/account/`);
      if (page.doc?.querySelector("#kc-form-login")) {
        if (!page.doc.querySelector("#password"))
          page = await b.submit(page, "#kc-form-login", { username: "compat.user" });
        page = await b.submit(page, "#kc-form-login", {
          username: "compat.user",
          password: PASSWORD,
        });
      }
      if (page.status !== 200) throw new Error(`HTTP ${page.status} at ${page.url}`);
      const { doc } = page;
      const res = { url: page.url };
      const assets = [
        ...doc.querySelectorAll(
          'script[src], link[rel="stylesheet"][href], link[rel="modulepreload"][href]',
        ),
      ].map((el) => new URL(el.getAttribute("src") ?? el.getAttribute("href"), res.url).href);
      if (!assets.some((u) => u.includes("/account/archscape/")))
        throw new Error("not the Archscape account bundle");
      for (const url of assets) {
        const r = await fetch(url);
        if (r.status !== 200) throw new Error(`${r.status} for ${url.replace(base, "")}`);
      }
      for (const [lang, expected] of [
        ["de", "Schnellsuche"],
        ["id", "Cari cepat"],
      ]) {
        const messages = await (await fetch(`${base}/resources/${REALM}/account/${lang}`)).json();
        const get = (k) =>
          Array.isArray(messages) ? messages.find((m) => m.key === k)?.value : messages[k];
        if (get("archscapeQuickSearch") !== expected)
          throw new Error(`${lang}: archscapeQuickSearch = ${get("archscapeQuickSearch")}`);
      }
    },
  };
}

// Only this run's log lines: earlier runs may have logged errors since fixed.
function templateErrors(service, since) {
  const logs = execFileSync(
    "docker",
    ["compose", "-f", COMPOSE, "logs", "--no-color", "--since", since, service],
    { encoding: "utf8", maxBuffer: 64 << 20 },
  );
  return logs
    .split("\n")
    .filter((l) => /freemarker|template|FTL|theme/i.test(l) && /ERROR|WARN|Exception/.test(l))
    .filter((l) => !/Theme .* not found|cache-themes|cache-templates/i.test(l));
}

const wanted = process.argv.slice(2);
let failures = 0;
const summary = [];
for (const v of VERSIONS.filter((v) => !wanted.length || wanted.includes(v.name))) {
  const base = `http://localhost:${v.port}`;
  try {
    await fetch(`${base}/realms/${REALM}/.well-known/openid-configuration`).then((r) => {
      if (!r.ok) throw new Error();
    });
  } catch {
    console.log(`\n── Keycloak ${v.name}: not running on ${base}, skipped`);
    summary.push([v.name, "not running"]);
    continue;
  }
  const version = (
    await (
      await fetch(`${base}/admin/serverinfo`, {
        headers: { authorization: `Bearer ${await adminToken(base)}` },
      })
    ).json()
  ).systemInfo?.version;
  console.log(`\n── Keycloak ${version ?? v.name} (${base})`);
  await resetUsers(base);
  const started = new Date().toISOString();
  let passed = 0;
  let failed = 0;
  for (const [name, run] of Object.entries(tests(base))) {
    try {
      const note = await run();
      passed++;
      console.log(`  ✓ ${name}${note ? ` (${note})` : ""}`);
    } catch (e) {
      failed++;
      console.log(`  ✗ ${name}\n      ${e.message}`);
    }
  }
  const errors = templateErrors(v.service, started);
  if (errors.length) {
    failed++;
    console.log(
      `  ✗ server log: ${errors.length} theme/template error(s)\n      ${errors.slice(0, 5).join("\n      ")}`,
    );
  } else {
    passed++;
    console.log("  ✓ server log: no theme or template errors");
  }
  failures += failed;
  summary.push([
    version ?? v.name,
    failed ? `${failed} failed, ${passed} passed` : `all ${passed} passed`,
  ]);
}
console.log("\n── Summary");
for (const [name, result] of summary) console.log(`  ${name.padEnd(8)} ${result}`);
process.exit(failures ? 1 : 0);
