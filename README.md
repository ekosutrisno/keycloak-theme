# Archscape — a modern Keycloak theme with Tailwind CSS

[![Keycloak](https://img.shields.io/badge/Keycloak-26.0%20–%2026.8-4d4d4d?logo=keycloak)](#compatibility)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**Archscape** is a free, open-source **Keycloak theme** for the login pages, the account console, emails and the
welcome page. It's built with **Tailwind CSS v4** and **shadcn/ui**, with **dark mode**, **passkeys**,
**right-to-left** layouts and **30+ languages**, and it ships as a single JAR you drop into Keycloak.

<p align="center">
  <img src=".github/screenshots/sign-in.webp" width="49%" alt="Archscape Keycloak login page in light mode" />
  <img src=".github/screenshots/sign-in-dark.webp" width="49%" alt="Archscape Keycloak login page in dark mode" />
</p>

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Compatibility](#compatibility)
- [Quick start with Docker](#quick-start-with-docker)
- [Install](#install)
- [Configuration](#configuration)
- [Make it your brand](#make-it-your-brand)
- [Development](#development)
- [License](#license)

## Features

- **Login theme:** all 47 Keycloak login templates restyled: sign-in, registration, password reset, email
  verification, OTP with a device picker, recovery codes, passkeys and security keys, consent, device flow,
  required actions, identity-provider linking, organizations, error and info pages.
- **Account console:** built on Keycloak's own `keycloak.v3` account theme, the latest one (Keycloak 26.8.2), and
  follows its structure: the same pages, routes, navigation (`content.json`), feature flags, Account REST API and
  message bundles. Only the PatternFly UI is replaced, by React + Tailwind + [shadcn/ui](https://ui.shadcn.com),
  with a collapsible sidebar and quick search (`⌘K`).
- **Email theme:** HTML and plain-text emails in the same style.
- **Welcome page**, and the Archscape logo in the admin console.
- **Dark mode** that follows the system, with a toggle that's remembered per browser.
- **Passkey sign-in** (conditional UI) on the username and password pages.
- **Responsive** and keyboard-accessible, with visible focus rings; login text meets WCAG AA contrast.
- **Languages:** everything Keycloak ships, with Archscape's own login strings in 30+ languages, including
  **Indonesian**, and **right-to-left** layouts for Arabic and Persian.
- **Self-contained:** one ~600 KB JAR, no CDN or external fonts.

## Screenshots

### Sign-in

| Sign in, with passkey and social sign-in                                                                            | Dark mode                                                                                    |
| ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| <img src=".github/screenshots/sign-in.webp" alt="Keycloak login page with passkey and GitHub sign-in" />            | <img src=".github/screenshots/sign-in-dark.webp" alt="Keycloak login page in dark mode" />   |
| **Right to left (Arabic)**                                                                                          | **Admin console sign-in**                                                                    |
| <img src=".github/screenshots/sign-in-rtl.webp" alt="Keycloak login page in Arabic, right to left" />               | <img src=".github/screenshots/admin-sign-in.webp" alt="Keycloak admin console login page" /> |
| **Registration, with grouped profile fields and terms**                                                             | **Forgot password**                                                                          |
| <img src=".github/screenshots/register.webp" alt="Keycloak registration page with user profile groups and terms" /> | <img src=".github/screenshots/forgot-password.webp" alt="Keycloak forgot password page" />   |

<p align="center">
  <img src=".github/screenshots/sign-in-mobile.webp" width="300" alt="Keycloak login page on mobile" />
</p>

### Two-factor, passkeys and organizations

| One-time code with three devices (Indonesian)                                                           | Try another way (Indonesian)                                                                                   |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| <img src=".github/screenshots/otp.webp" alt="Keycloak OTP page with a device picker, in Indonesian" />  | <img src=".github/screenshots/try-another-way.webp" alt="Keycloak select authenticator page, in Indonesian" /> |
| **Security key sign-in**                                                                                | **Organization picker**                                                                                        |
| <img src=".github/screenshots/security-key.webp" alt="Keycloak WebAuthn security key sign-in page" />   | <img src=".github/screenshots/organization.webp" alt="Keycloak organization selection page" />                 |
| **Authenticator setup**                                                                                 | **Passkey registration**                                                                                       |
| <img src=".github/screenshots/authenticator-setup.webp" alt="Keycloak TOTP authenticator setup page" /> | <img src=".github/screenshots/passkey-setup.webp" alt="Keycloak passkey registration page" />                  |

### Consent, profile and sessions

| Consent                                                                                               | Update profile, two columns                                                                                     |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| <img src=".github/screenshots/consent.webp" alt="Keycloak OAuth consent page" />                      | <img src=".github/screenshots/update-profile.webp" alt="Keycloak update profile page with two-column layout" /> |
| **Device login**                                                                                      | **Sign-out confirmation**                                                                                       |
| <img src=".github/screenshots/device-code.webp" alt="Keycloak device authorization user code page" /> | <img src=".github/screenshots/logout-confirm.webp" alt="Keycloak logout confirmation page" />                   |

### Account console

| Personal info                                                                                                                          | Dark mode                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| <img src=".github/screenshots/account.webp" alt="Keycloak account console, personal info" />                                           | <img src=".github/screenshots/account-dark.webp" alt="Keycloak account console in dark mode" /> |
| **Signing in: security keys and passkeys**                                                                                             | **Welcome page**                                                                                |
| <img src=".github/screenshots/account-security.webp" alt="Keycloak account console signing in page with security keys and passkeys" /> | <img src=".github/screenshots/welcome.webp" alt="Keycloak welcome page" />                      |

<p align="center">
  <img src=".github/screenshots/email.webp" width="600" alt="Keycloak password reset email" />
</p>

## Compatibility

Built against **Keycloak 26.8.2**. Each release below is tested with [`compat/`](./compat/README.md): 16 smoke
checks per version, covering every main flow, its emails and the account console.

| Keycloak | 26.0 | 26.2 | 26.4 | 26.6 | 26.7 | 26.8 |
| -------- | :--: | :--: | :--: | :--: | :--: | :--: |
| Status   |  ✅  |  ✅  |  ✅  |  ✅  |  ✅  |  ✅  |

Keycloak ships its own Indonesian from 26.6; on older releases only Archscape's strings are translated.
Tested in Chromium-based browsers, Firefox and Safari.

## Quick start with Docker

The [`example/`](./example) folder runs Keycloak 26.8.2 with the built JAR, a mail catcher and a sample realm:

```bash
cd example
docker compose up -d
```

On first start Keycloak imports [`archscape-realm-sample.json`](./example/archscape-realm-sample.json), a realm
named `theme` that turns on the features the theme styles:

| Open                                                          | Sign in with         | What you'll see                                                                        |
| ------------------------------------------------------------- | -------------------- | -------------------------------------------------------------------------------------- |
| [Account console](http://localhost:8888/realms/theme/account) | `demo` / `demo123`   | Personal info with grouped profile fields, Signing in, Organizations (Acme and Globex) |
| [Sign-in page](http://localhost:8888/realms/theme/account)    | –                    | Passkey and GitHub buttons, registration with terms, forgot password, four languages   |
| [Admin console](http://localhost:8888/admin)                  | `admin` / `admin123` | The admin sign-in page; manage the `theme` realm                                       |
| [Mail catcher](http://localhost:5050)                         | –                    | Verification and password-reset emails in the Archscape style                          |

To see the organization picker, sign in to an app with the `organization` scope; to try the security-key or
authenticator setup, add them from the account console's **Signing in** page. The GitHub button is for show:
its client secret is a placeholder, so set your own GitHub OAuth app under **Identity providers** to use it.

The import only runs when the realm doesn't exist yet. To start over, run `docker compose down` and then
`docker compose up -d` again (the example keeps its data inside the container).

## Install

1. [Build the JAR](#build-the-jar), or use the ready-built [`example/archscape-26.8.2.jar`](./example/archscape-26.8.2.jar).
2. Copy it into Keycloak's `providers/` folder. With Docker, mount it:

   ```yaml
   services:
     keycloak:
       image: quay.io/keycloak/keycloak:26.8.2
       command: start-dev
       volumes:
         - ./archscape-26.8.2.jar:/opt/keycloak/providers/archscape-26.8.2.jar
   ```

3. Choose the theme in one of these places:

   | Scope        | Where                                                                        |
   | ------------ | ---------------------------------------------------------------------------- |
   | One realm    | **Realm settings → Themes**: login, account and email theme `archscape`      |
   | One client   | **Clients → your client → Login settings → Login theme**                     |
   | Whole server | `conf/keycloak.conf`, see [`example/keycloak.conf`](./example/keycloak.conf) |

   ```properties
   spi-theme-default=archscape
   spi-theme-welcome-theme=archscape
   spi-theme-admin-theme=archscape
   ```

Optional: turn on registration, "Forgot password" and "Remember me" under **Realm settings → Login**, and the
setup steps users should see under **Authentication → Required actions**.

## Configuration

Set these in `archscape/login/theme.properties` (or in a child theme that sets `parent=archscape`):

| Property                         | Default | What it does                                                                                           |
| -------------------------------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `darkMode`                       | `true`  | Show the light/dark toggle and follow the system setting. `false` keeps the login pages light.         |
| `footerLinks`                    | none    | Links in the footer, as `messageKey\|url` pairs, e.g. `archscapePrivacy\|https://example.com/privacy`. |
| `archscapeProfileTwoColumnsFrom` | `7`     | Profile forms with this many fields or more get a wider, two-column card on large screens.             |

In a realm's user profile, annotate an attribute with `archscapeFieldWidth: full` to give it a full row. To
keep one `<select>` native instead of the styled dropdown, add `data-native` to it.

## Make it your brand

Every page takes its name from the realm and its look from a few files, so a rebrand is mostly swapping files and
editing colour variables. After any change, rebuild with `npm run build` (CSS and account console) or
`npm run package` (also the JAR).

### 1. Name

Set the name in the admin console: **Realm settings → General**.

| Field                 | Where it shows                                                                  |
| --------------------- | ------------------------------------------------------------------------------- |
| **Display name**      | Page titles, the footer (`© 2026 Your Name`), the account console, email header |
| **HTML display name** | The brand next to the logo in the sign-in top bar                               |

Three static pages spell out "Archscape" and need a text edit: the welcome page
(`archscape/welcome/index.ftl`) and the sample legal pages (`archscape/login/resources/legal/terms.html` and
`privacy.html`). To change the account console's tab title, set `title=` in `archscape/account/theme.properties`.

### 2. Logo

The logo is a square mark (32×32 viewBox SVG works best). Replace these files and keep their names:

| File                                       | Used on                                             |
| ------------------------------------------ | --------------------------------------------------- |
| `archscape/login/resources/img/mark.svg`   | Sign-in pages: top bar and card                     |
| `archscape/welcome/resources/img/mark.svg` | Welcome page                                        |
| `account-ui/public/mark.svg`               | Account console sidebar (copied on `npm run build`) |

The admin console shows a wordmark on a dark header: put a light-coloured SVG in
`archscape/common/resources/public/` and point `logo=/public/<file>.svg` at it in
`archscape/admin/theme.properties`.

**Dark mode:** the default mark is near-black, and dark mode inverts it (`.dark .kc-mark { filter: invert(1) }`
in `archscape/common/resources/css/tailwind.css`, and `dark:invert` in `account-ui/src/root/Sidebar.tsx`). A
coloured logo would come out in the wrong colours, so remove that rule, or use a logo that reads on both light and
dark backgrounds. In the account console you can instead set `logo=<file>.svg` in
`archscape/account/theme.properties` (file in `account-ui/public/`): a theme logo is never inverted. `logoUrl=`
sets where the sidebar logo links to.

### 3. Favicons

| File                                                                | Used on         |
| ------------------------------------------------------------------- | --------------- |
| `archscape/login/resources/img/favicon.svg`, `apple-touch-icon.png` | Sign-in pages   |
| `account-ui/public/favicon.svg`, `apple-touch-icon.png`             | Account console |
| `archscape/common/resources/public/favicon.svg`                     | Welcome page    |

`apple-touch-icon.png` is 180×180.

### 4. Colours, corners and font

All design tokens live in [`archscape/common/resources/css/theme.css`](./archscape/common/resources/css/theme.css),
shared by the sign-in pages and the account console, with a `:root` block for light mode and a `.dark` block for
dark mode. The variable names follow [shadcn/ui](https://ui.shadcn.com/docs/theming):

| Variable                             | Controls                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------- |
| `--primary`, `--primary-foreground`  | Primary buttons and the selected state (near-black by default)                  |
| `--brand` and `--brand-50` … `-950`  | Accent colour: some links, checkbox and radio options, the welcome page drawing |
| `--background`, `--card`, `--border` | Page canvas, cards and hairlines                                                |
| `--radius`                           | Corner rounding for cards, fields and buttons                                   |
| `--font-sans`                        | Font stack (system fonts by default; no web font is loaded)                     |

For a coloured primary button, set `--primary` to your brand colour in both blocks and keep
`--primary-foreground` readable on it (aim for 4.5:1 contrast).

### 5. Footer links and emails

- Footer links: `footerLinks=` in `archscape/login/theme.properties` (see [Configuration](#configuration)).
- Emails use the realm's display name as their header text; there's no image to swap.
- Sender name and address: **Realm settings → Email**.

> Keeping your changes in a fork makes them easy to carry to new Archscape releases: they're all in the files
> above, apart from the realm settings.

## Development

Requirements: Node `^22.18.0 || ^24.11.0 || >=26.0.0`; Java and Maven to package the JAR. The toolchain is
[Vite+](https://viteplus.dev): Vite builds the CSS and the account console, Vitest runs the tests, Oxlint and
Oxfmt lint and format.

```bash
# inside the themes/ folder of a Keycloak installation
git clone https://github.com/ekosutrisno/keycloak-theme.git themes
cd themes
npm install
npm run dev            # rebuild styles.css on every template or CSS change
npm run dev:account    # rebuild the account console (second terminal)
```

Start Keycloak with `bin/kc.sh start-dev` and the theme reloads on refresh.

| Command               | What it does                                                  |
| --------------------- | ------------------------------------------------------------- |
| `npm run dev`         | Watch and rebuild `styles.css`                                |
| `npm run dev:account` | Watch and rebuild the account console                         |
| `npm run build`       | Build `styles.css` and the account console                    |
| `npm test`            | Run the unit tests once (`npm run test:watch` to watch)       |
| `npm run check`       | Format, lint and type check (`npx vp check --fix` to fix)     |
| `npm run verify`      | Check, test and build: run before committing                  |
| `npm run package`     | Build everything and package `target/archscape-<version>.jar` |

> In watch mode Tailwind only adds classes, so a deleted class stays in `styles.css` until the next `npm run build`.

### Build the JAR

```bash
npm run package
```

Maven packages `archscape/` straight into `target/archscape-<version>.jar`.

### Compatibility tests

```bash
docker compose -f compat/compose.yaml up -d
node compat/run.mjs
```

Runs the theme on six Keycloak releases side by side. See [`compat/README.md`](./compat/README.md).

<details>
<summary><b>Project layout</b></summary>

| Path                                          | What it is                                                                          |
| --------------------------------------------- | ----------------------------------------------------------------------------------- |
| `archscape/`                                  | The theme Keycloak loads: `login`, `account`, `admin`, `email`, `welcome`, `common` |
| `archscape/common/resources/css/theme.css`    | Design tokens (shadcn variable names, light and dark), shared by login and account  |
| `archscape/common/resources/css/tailwind.css` | Tailwind source for the login pages                                                 |
| `archscape/common/resources/css/styles.css`   | Built CSS (`vp build`): don't edit by hand                                          |
| `archscape/login/resources/js/`               | Scripts used by the login pages                                                     |
| `account-ui/`                                 | Account console source (React, shadcn/ui in `src/components/ui`)                    |
| `archscape/account/resources/`                | Built account console (`vp build account-ui`): don't edit by hand                   |
| `tests/`                                      | Vitest tests for the scripts, messages and theme structure                          |
| `compat/`                                     | Docker Compose and smoke tests across Keycloak releases                             |
| `example/`                                    | Ready-to-run Docker Compose setup with the JAR                                      |

</details>

<details>
<summary><b>Design and layout</b></summary>

Both the login pages and the account console use a flat neutral canvas, a slim top bar, hairline-bordered
cards and 8px radii.

- **Login:** brand and display controls in the top bar, a heading above a compact card, secondary links under
  the card, and a footer row. Every `<select>` is drawn as a shadcn-style Select by `login/resources/js/select.js`;
  the hidden native select still submits.
- **Profile forms** (register, update profile, IdP review, update email): group headings sit under a divider.
  Long forms get two columns once there is room; text areas, multi-selects, option lists and multi-value
  fields take the full row.
- **Account console:** `archscape/account` sets `parent=keycloak.v3`, so messages, the Account REST API and the
  `account-console` client come from Keycloak's console theme; `index.ftl` passes the same environment (with
  fallbacks for older 26.x) and `account-ui/public/content.json` keeps Keycloak 26.8.2's navigation, paths and
  feature flags. The UI itself: a sidebar with grouped icon links (collapsible, remembered per browser), quick search
  (`⌘K` / `Ctrl+K` / `/`) with recent pages first, and a top bar with the breadcrumb, theme toggle and account
  menu, centred and capped at 76rem.
- **Account pages** share one structure in `account-ui/src/components/page/`: `Page` (heading, description and
  a loading skeleton), `Section` and `SectionGroup` (cards), `SectionRow` / `RowIcon` / `RowText` / `EmptyRow`
  (lists), `FieldRow` (settings rows) and `SaveBar` (sticky Save and Cancel, with a prompt before leaving
  unsaved changes).

</details>

<details>
<summary><b>Message files</b></summary>

- `login/` and `email/` use Java's MessageFormat: placeholders are `{0}`, and an apostrophe is written twice
  (`won''t`). A single `'` starts a quoted run, so `won't` prints "wont".
- `account/` is read by i18next: placeholders are `{{name}}` or `{{0}}`, and `'` is a plain apostrophe.

All three themes inherit Keycloak's messages, which change with each release, so Archscape's files hold only
its own keys and deliberate overrides; a full copy goes stale. Chinese is the exception: Keycloak ships
`zh_Hans`/`zh_Hant` and Archscape `zh_CN`/`zh_TW`, so those mirror Keycloak's text.

`tests/messages.test.js` checks this against the Keycloak jars in `../lib`, and is skipped when they're not
there.

</details>

<details>
<summary><b>What the tests cover</b></summary>

- Login scripts: password policy hints, multi-value fields, session polling, user-profile inputs, dark mode,
  passkeys and WebAuthn.
- Account console: helpers, profile form fields, sidebar and quick search, stored preferences, top bar.
- Theme structure: the theme descriptor, `theme.properties` imports, `<#import>` targets, scripts the templates
  load, the built CSS and account bundle, and no PatternFly or old branding left.
- Messages: placeholders and overrides against Keycloak's own files, for every language.

</details>

## License

[MIT](./LICENSE) © Eko Sutrisno. Contributions and issues are welcome on
[GitHub](https://github.com/ekosutrisno/keycloak-theme).
