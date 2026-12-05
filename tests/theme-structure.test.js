// @vitest-environment node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const ROOT = join(import.meta.dirname, "..");
const THEME = join(ROOT, "secura");
const read = (path) => readFileSync(path, "utf8");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function properties(path) {
  return Object.fromEntries(
    read(path)
      .split("\n")
      .filter((line) => line.includes("=") && !line.trim().startsWith("#"))
      .map((line) => {
        const i = line.indexOf("=");
        return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
      }),
  );
}

const descriptor = JSON.parse(read(join(ROOT, "META-INF/keycloak-themes.json")));
const theme = descriptor.themes[0];
const templates = walk(THEME).filter((path) => path.endsWith(".ftl"));

describe("theme descriptor", () => {
  it("declares the secura theme", () => {
    expect(descriptor.themes).toHaveLength(1);
    expect(theme.name).toBe("secura");
  });

  it.each(theme.types)("has a folder for the %s theme type", (type) => {
    expect(existsSync(join(THEME, type))).toBe(true);
  });
});

describe("theme.properties", () => {
  const files = theme.types
    .map((type) => join(THEME, type, "theme.properties"))
    .filter((path) => existsSync(path));

  it.each(files.map((path) => [relative(ROOT, path), path]))(
    "%s only imports themes that exist",
    (_name, path) => {
      const imports = properties(path).import;
      for (const ref of imports ? imports.split(",") : []) {
        const [type, name] = ref.trim().split("/");
        expect(name).toBe(theme.name);
        expect(existsSync(join(THEME, type))).toBe(true);
      }
    },
  );

  it("login theme points at its own name", () => {
    expect(properties(join(THEME, "login/theme.properties")).loginTheme).toBe(theme.name);
  });
});

describe("templates", () => {
  it.each(templates.map((path) => [relative(ROOT, path), path]))(
    "%s only imports templates that exist",
    (_name, path) => {
      const imports = [...read(path).matchAll(/<#import "([^"]+)"/g)].map((m) => m[1]);
      for (const name of imports) {
        expect(existsSync(join(path, "..", name)), `missing ${name}`).toBe(true);
      }
    },
  );

  it("every theme script loaded by a template exists or comes from the parent theme", () => {
    const own = new Set(readdirSync(join(THEME, "login/resources/js")));
    // Provided by Keycloak's base login theme, not by this theme.
    const inherited = new Set(["webauthnAuthenticate.js", "webauthnRegister.js"]);
    const used = templates.flatMap((path) =>
      [...read(path).matchAll(/resourcesPath}\/js\/([\w-]+\.js)/g)].map((m) => m[1]),
    );
    for (const script of used) {
      expect(own.has(script) || inherited.has(script), `missing ${script}`).toBe(true);
    }
  });
});

describe("styles", () => {
  const source = read(join(THEME, "common/resources/css/tailwind.css"));
  const tokens = read(join(THEME, "common/resources/css/theme.css"));
  const built = join(THEME, "common/resources/css/styles.css");
  const alertTypes = ["success", "warning", "error", "info", "general"];

  it("draws alerts like Archscape: card, outline icon per type, red callout for errors", () => {
    const alert = read(join(THEME, "login/alert.ftl"));
    for (const type of ["success", "warning", "error"]) {
      expect(alert, type).toContain(`<#case "${type}">`);
    }
    expect(alert).toContain("<#default>");
    expect(alert).toContain('class="kc-alert-icon"');
    expect(alert).toMatch(
      /role="\$\{\(type == 'error' \|\| type == 'warning'\)\?then\('alert', 'status'\)\}"/,
    );
    // No more filled, 20px status glyphs.
    expect(alert).not.toContain('fill="currentColor"');
    expect(source).toMatch(/@utility alert-base {[^}]*background-color: var\(--card\);/s);
    expect(source).toMatch(/@utility alert-error {[^}]*var\(--destructive\) 5%/s);
    for (const rule of [".kc-alert-icon {", ".kc-alert-title {", "@keyframes kc-alert-in"]) {
      expect(source, rule).toContain(rule);
    }
  });

  it("uses the alert macro instead of hand-built alerts", () => {
    for (const name of [
      "error.ftl",
      "login-recovery-authn-code-config.ftl",
      "delete-account-confirm.ftl",
    ]) {
      const file = read(join(THEME, "login", name));
      expect(file, name).toContain("<@loginAlert.alert");
      expect(file, name).not.toMatch(/class="[^"]*alert-(error|warning)/);
    }
  });

  it("safelists every alert type, because alert.ftl builds the class name at runtime", () => {
    expect(read(join(THEME, "login/alert.ftl"))).toContain('class="alert-${message.type}"');
    for (const type of alertTypes) {
      expect(source).toContain(type);
      expect(source).toContain(`@utility alert-${type}`);
    }
  });

  it("has a built styles.css with the alerts and design tokens (run `vp build`)", () => {
    expect(existsSync(built)).toBe(true);
    const css = read(built);
    for (const type of alertTypes) expect(css).toContain(`.alert-${type}`);
    // Light and dark token sets, with the Secura brand blue as the accent.
    for (const token of [
      "--background",
      "--card",
      "--input",
      "--ring",
      "--primary",
      "--brand-600",
    ]) {
      expect(css).toContain(`${token}:`);
    }
    expect(css).toContain(".dark{");
    expect(css).toMatch(/--brand:#2270ee/i);
  });

  it("uses Archscape's neutral primary, radius and button variants", () => {
    // Near-black primary in light mode, near-white in dark mode; Secura's blue stays as --brand.
    expect(tokens).toMatch(/:root\s*{[^}]*--primary: oklch\(0\.205 0 0\)/s);
    expect(tokens).toMatch(/\.dark\s*{[^}]*--primary: oklch\(0\.922 0 0\)/s);
    expect(tokens).toContain("--radius: 0.75rem;");
    expect(tokens).toContain("--radius-md: calc(var(--radius) - 2px);");
    for (const rule of [
      ".btn-primary {",
      ".btn-outline {",
      ".btn-ghost {",
      ".btn-destructive {",
      ".btn-sm {",
    ]) {
      expect(source, rule).toContain(rule);
    }
    // Tinted destructive, a press, and the soft focus ring.
    expect(source).toMatch(
      /\.btn-destructive {[^}]*color-mix\(in oklab, var\(--destructive\) 10%/s,
    );
    expect(source).toContain("transform: translateY(1px);");
    // The larger radius scale must not turn checkboxes into circles.
    expect(source).toMatch(/\.kc-card input\[type="checkbox"\] {\s*border-radius: 4px;/);
    expect(source).toMatch(/\.btn:focus-visible {[^}]*var\(--ring\) 50%/s);
  });

  it("styles login fields like Archscape's Input", () => {
    // Light outline (same grey as borders), soft focus ring, red ring when invalid.
    expect(tokens).toMatch(/:root\s*{[^}]*--input: oklch\(0\.922 0 0\)/s);
    expect(tokens).toMatch(/\.dark\s*{[^}]*--input: oklch\(1 0 0 \/ 15%\)/s);
    expect(source).toMatch(
      /min-height: 2\.25rem;\s*padding: 0\.25rem 0\.625rem;\s*font-size: 1rem;/,
    );
    expect(source).toMatch(/@media \(min-width: 768px\)[^@]*font-size: 0\.875rem;/s);
    expect(source).toMatch(/\[aria-invalid="true"\] {[^}]*var\(--destructive\) 20%/s);
    expect(source).toMatch(/:disabled {\s*opacity: 0\.5;/);
  });

  it("uses only the shared button classes in the login templates' tool buttons", () => {
    const recovery = read(join(THEME, "login/login-recovery-authn-code-config.ftl"));
    expect(recovery.match(/class="btn btn-outline btn-sm"/g)).toHaveLength(3);
    expect(recovery).not.toContain("ring-brand-600");
  });

  it("shares one token file (shadcn variable names) between login and account", () => {
    expect(source).toContain('@import "./theme.css"');
    expect(read(join(ROOT, "account-ui/src/index.css"))).toContain(
      "secura/common/resources/css/theme.css",
    );
    for (const token of ["--primary:", "--primary-foreground:", "--popover:", "--secondary:"]) {
      expect(tokens).toContain(token);
    }
  });
});

describe("account console", () => {
  const resources = join(THEME, "account/resources");
  const manifest = JSON.parse(read(join(resources, ".vite/manifest.json")));
  const index = read(join(THEME, "account/index.ftl"));

  it("has a built bundle whose manifest entry Keycloak can find (run `vp build account-ui`)", () => {
    const entry = manifest["src/main.tsx"];
    expect(entry?.isEntry).toBe(true);
    expect(existsSync(join(resources, entry.file))).toBe(true);
    for (const css of entry.css) expect(existsSync(join(resources, css))).toBe(true);
  });

  it("ships no PatternFly: no pf- classes, PatternFly fonts or vendored React import map", () => {
    const files = walk(join(resources, "assets"));
    expect(files.filter((f) => /RedHat|pficon|fa-solid/i.test(f))).toEqual([]);
    for (const file of files.filter((f) => f.endsWith(".css"))) {
      expect(read(file), file).not.toMatch(/\.pf-v\d/);
    }
    expect(index).not.toContain("importmap");
    expect(index).not.toMatch(/pf-v\d/);
    expect(existsSync(join(resources, "css/account.css"))).toBe(false);
  });

  it("follows the navigation of Keycloak's own console (content.json)", () => {
    const content = JSON.parse(read(join(resources, "content.json")));
    const paths = content.flatMap((item) =>
      item.children ? item.children.map((c) => c.path) : [item.path],
    );
    expect(paths).toEqual([
      "",
      "account-security/signing-in",
      "account-security/device-activity",
      "account-security/linked-accounts",
      "applications",
      "verifiable-credentials",
      "groups",
      "organizations",
      "resources",
    ]);
  });

  it("passes the same environment as keycloak.v3, with fallbacks for older 26.x", () => {
    for (const field of [
      "serverBaseUrl",
      "realm",
      "clientId",
      "resourceUrl",
      "baseUrl",
      "locale",
      "scope",
    ]) {
      expect(index).toContain(`"${field}":`);
    }
    expect(index).toContain("darkMode!true");
    expect(index).toContain("isLinkedAccountsEnabled!realm.identityFederationEnabled");
    expect(index).toContain("isViewApplicationsEnabled!true");
    expect(index).toContain('localStorage.getItem("theme")');
  });

  it("translates Secura's own console strings in every account language", () => {
    const dir = join(THEME, "account/messages");
    const keys = [
      "securaDarkMode",
      "securaNavigation",
      "securaPreviousPage",
      "securaNextPage",
      "securaManage",
      "securaQuickSearch",
      "securaQuickSearchPlaceholder",
      "securaPages",
      "securaRecent",
      "securaNoResults",
      "securaCollapseSidebar",
      "securaExpandSidebar",
      "securaBreadcrumb",
      "securaAccountMenu",
    ];
    for (const file of readdirSync(dir)) {
      for (const key of keys) {
        expect(read(join(dir, file)), `${file} ${key}`).toMatch(new RegExp(`^${key}=\\S`, "m"));
      }
    }
  });
});

describe("no PatternFly in the login theme", () => {
  it("uses no pf- classes and its own password toggle script", () => {
    const login = walk(join(THEME, "login")).filter((p) => /\.(ftl|js|properties)$/.test(p));
    const offenders = login.filter(
      (p) => !p.includes("/messages/") && /\bpf-v\d|\bpf-m-/.test(read(p)),
    );
    expect(offenders.map((p) => relative(ROOT, p))).toEqual([]);
    expect(existsSync(join(THEME, "login/resources/js/passwordVisibility.js"))).toBe(true);
  });
});

describe("layout template", () => {
  const template = read(join(THEME, "login/template.ftl"));

  it("sets the text direction for RTL locales", () => {
    expect(template).toContain("locale.rtl");
    expect(read(join(THEME, "account/index.ftl"))).toContain('dir="${pageDir}"');
  });

  it("supports Keycloak's dark mode switch", () => {
    expect(template).toContain('name="color-scheme"');
    expect(template).toContain("darkMode!true");
  });

  it("labels the light/dark toggle in every login language", () => {
    expect(template).toContain('aria-label="${msg("securaDarkMode")}"');
    const dir = join(THEME, "login/messages");
    for (const file of readdirSync(dir)) {
      expect(read(join(dir, file)), file).toMatch(/^securaDarkMode=\S/m);
    }
  });

  it("translates the layout's own strings in every login language", () => {
    const dir = join(THEME, "login/messages");
    const keys = ["securaChangeAccount", "securaSkipToContent", "securaFooterNavigation"];
    for (const file of readdirSync(dir)) {
      for (const key of keys) {
        expect(read(join(dir, file)), `${file} ${key}`).toMatch(new RegExp(`^${key}=\\S`, "m"));
      }
    }
    for (const key of keys) {
      const used = template + read(join(THEME, "login/footer.ftl"));
      expect(used).toContain(`msg("${key}")`);
    }
  });

  it("draws every login dropdown with the tested select.js (shadcn Select)", () => {
    expect(template).toContain('<script defer src="${url.resourcesPath}/js/select.js"></script>');
    expect(existsSync(join(THEME, "login/resources/js/select.js"))).toBe(true);
    // Profile selects carry the placeholder the custom trigger shows.
    const commons = read(join(THEME, "login/user-profile-commons.ftl"));
    expect(commons).toContain('data-placeholder="${msg("securaSelectOne")}"');
    const dir = join(THEME, "login/messages");
    for (const file of readdirSync(dir)) {
      expect(read(join(dir, file)), file).toMatch(/^securaSelectOne=\S/m);
    }
    // The popover and trigger styles exist, and the native select is only hidden, not removed.
    const css = read(join(THEME, "common/resources/css/tailwind.css"));
    for (const rule of [
      ".kc-dd-trigger {",
      ".kc-dd-list {",
      ".kc-dd-option {",
      "select.kc-dd-native",
    ]) {
      expect(css).toContain(rule);
    }
  });

  it("applies light/dark mode with the tested theme.js, blocking in <head>", () => {
    expect(template).toContain('<script src="${url.resourcesPath}/js/theme.js"></script>');
    const head = template.slice(0, template.indexOf("</head>"));
    expect(head).toContain("js/theme.js");
    // The old inline copy is gone, so there is one implementation to test.
    expect(template).not.toContain("localStorage.getItem(KEY)");
  });

  it("has the framed, compact shell: top bar, skip link, nested card with its heading, footer", () => {
    for (const hook of [
      'class="kc-topbar"',
      'class="kc-skip-link"',
      'href="#kc-card"',
      'id="kc-card" class="kc-card"',
      'class="kc-title" id="kc-page-title-custom"',
      'class="kc-card-shell"',
      'class="kc-frame"',
      "<@loginFooter.content/>",
    ]) {
      expect(template, hook).toContain(hook);
    }
    const css = read(join(THEME, "common/resources/css/tailwind.css"));
    for (const rule of [
      ".kc-topbar",
      ".kc-stage",
      ".kc-frame",
      ".kc-card-shell",
      ".kc-title",
      ".kc-identity",
      ".kc-password",
      ".kc-footer",
    ]) {
      expect(css, rule).toContain(`${rule} {`);
    }
  });

  it("keeps the heading and the secondary links inside the card", () => {
    const card = template.slice(
      template.indexOf('id="kc-card"'),
      template.indexOf("</main>", template.indexOf('id="kc-card"')),
    );
    expect(card).toContain('id="kc-page-title-custom"');
    expect(card).toContain('<#nested "info">');
    expect(card).toContain('<#nested "socialProviders">');
  });

  it("renders the copyright year on the server, with optional footer links", () => {
    const footer = read(join(THEME, "login/footer.ftl"));
    expect(footer).toContain('.now?string("yyyy")');
    expect(footer).not.toContain("<script");
    expect(footer).toContain("properties.footerLinks");
    expect(footer).not.toContain("kc-hatch");
  });

  it("has no hardcoded heading text", () => {
    expect(template).not.toMatch(/<h1[^>]*>\s*Auth\s*<\/h1>/);
  });
});

describe("branding", () => {
  it("has no EraID or Erajaya wording left", () => {
    const files = [
      ...walk(THEME).filter((path) => !path.includes("/account/resources/assets/")),
      ...["README.md", "LICENSE", "pom.xml", "package.json"].map((f) => join(ROOT, f)),
    ].filter((path) => /\.(ftl|properties|js|css|html|json|md|xml|svg|txt)$|LICENSE$/.test(path));

    const offenders = files.filter((path) => /eraid|erajaya/i.test(read(path)));
    expect(offenders.map((path) => relative(ROOT, path))).toEqual([]);
  });
});
