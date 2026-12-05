# Archscape Keycloak Theme

Author: **Eko Sutrisno**

- This theme structure is based on the `keycloak.v2` theme.
- Supported Keycloak versions: `v26+`
- Tested on `Chromium-based` browsers, `Firefox`, and `Safari`.
- Generated Jar file size under `350kb`.

![Welcome Page](./public/welcome_page.png)

## Change Theme

Via Realm (Will used by all client by default)

- Realm Settings -> Themes -> Login Theme

Via Specific Client

- Clients -> YOUR_CLIENT -> Login Settings -> Login Theme

Enable Login feature (optional)

- Realm Settings -> Login

Enable some Authentcation feature (optional)

- Configure Menu -> Authentication -> Required Action

## Intro

This theme focuses on customizing the Standard Login Theme page with full `responsive` support.

CSS Framework: **TailwindCSS v4** (config lives in `archscape/common/resources/css/tailwind.css` via `@theme`; there is no `tailwind.config.js`)

Customized Pages:

- Login
- Register (Include )
- Forgot/Reset Password
- Email Verification
- Update Email (Keycloak Preview Feature)
- Passcode (Keycloak Preview Feature)
- Recovery Code (Keycloak Preview Feature)
- Update Password
- Setup 2FA OTP
- Setup Recovery Code
- Setup Passkey
- Login with (OTP, Recovery Code, Passkey)
- OAuth Grant Login
- Update Profile when new attributes are required
- Custom Alert Style
- Social Provider Layout and Button Style

## Local Development

The toolchain is [Vite+](https://viteplus.dev) (`vite-plus`): Vite 8 builds the Tailwind CSS v4 styles,
Vitest runs the tests, and Oxlint + Oxfmt lint and format the code. Node `^22.18.0 || ^24.11.0 || >=26.0.0` is required.

- Clone this repo into the `themes` directory of your Keycloak installation and install the dependencies

```sh
git clone https://github.com/ekosutrisno/keycloak-theme.git themes
cd themes
npm install
```

- Point Keycloak at the theme (`conf/keycloak.conf`, see `example/keycloak.conf`) and start it in dev mode, so template and CSS changes show up on refresh

```sh
bin/kc.sh start-dev --features=preview
```

- Rebuild the CSS whenever a template or `tailwind.css` changes (watch mode)

```sh
npm run dev
```

- Rebuild the account console whenever its source in `account-ui/` changes (watch mode, in a second terminal)

```sh
npm run dev:account
```

The account console is a React + Tailwind + [shadcn/ui](https://ui.shadcn.com) app with the same pages,
routes and environment as Keycloak's own console (`keycloak.v3`), and no PatternFly. Keycloak loads it
through the Vite manifest in `archscape/account/resources/.vite/manifest.json`.

### Project layout

| Path                                          | What it is                                                                           |
| --------------------------------------------- | ------------------------------------------------------------------------------------ |
| `archscape/`                                  | The theme Keycloak loads (`login`, `account`, `admin`, `email`, `welcome`, `common`) |
| `archscape/common/resources/css/theme.css`    | Design tokens (shadcn variable names, light and dark), shared by login and account   |
| `archscape/common/resources/css/tailwind.css` | Tailwind source for the login pages: alert styles, components, safelist              |
| `archscape/common/resources/css/styles.css`   | Built CSS, written by `vp build` — don't edit by hand                                |
| `archscape/login/resources/js/`               | Theme scripts used by the login pages                                                |
| `account-ui/`                                 | Account console source (React, shadcn/ui components in `src/components/ui`)          |
| `archscape/account/resources/`                | Built account console, written by `vp build account-ui` — don't edit by hand         |
| `tests/`                                      | Vitest tests (jsdom) for the scripts and the theme structure                         |
| `vite.config.ts`                              | Vite+ config: build, test, lint and format settings                                  |

### Scripts

| Command               | What it does                                                            |
| --------------------- | ----------------------------------------------------------------------- |
| `npm run dev`         | `vp build --watch` — rebuild `styles.css` on every template/CSS change  |
| `npm run dev:account` | `vp build account-ui --watch` — rebuild the account console on change   |
| `npm run build`       | build `styles.css` and the account console                              |
| `npm test`            | `vp test` — run all tests once                                          |
| `npm run test:watch`  | `vp test watch` — re-run tests on change                                |
| `npm run check`       | `vp check` — format, lint and type check (`vp check --fix` to auto-fix) |
| `npm run verify`      | check + test + build, run this before committing                        |
| `npm run package`     | build the CSS, the account console and the theme JAR with Maven         |

> In watch mode Tailwind only ever adds classes, so a class you delete stays in `styles.css` until the next `npm run build`.

### Tests

`npm test` covers:

- `password-policy.js`: every password rule Keycloak can send (length, upper/lower case, digits, special characters)
- `kcMultivalued.js`: adding, removing and renumbering multi-value fields
- `authChecker.js`: session polling, redirects and reloads (with fake timers and cookies)
- `userProfile.js`: annotated inputs that exist on load or are added later, and their cleanup
- `theme.js`: the login pages' light/dark mode (stored choice, OS preference, toggle, other tabs)
- Account console (`account-ui/src/__tests__`): helpers, the user-profile form fields, the sidebar
  model and quick search ranking (`navigation.ts`), stored preferences and shortcuts
  (`preferences.ts`), profile initials, and the sidebar, ⌘K quick search and top bar components
- Theme structure: the theme descriptor, `theme.properties` imports, `<#import>` targets, scripts the templates load,
  the alert safelist, the built CSS, the account console bundle and navigation, that no PatternFly is left in the
  login or account theme, and that no old branding is left

### Layout

Both the login pages and the account console follow the layout of Cloudflare's current dashboard,
with Archscape's own branding: a flat neutral canvas, a slim top bar, hairline-bordered cards and 8px radii.

- Login: brand and display controls in the top bar, a large heading above a compact card, secondary
  links under the card, and a footer row. Every `<select>` is drawn as a shadcn-style Select by
  `login/resources/js/select.js` (the hidden native select still submits; add `data-native` to opt out). Optional footer links go in `login/theme.properties`:
  `footerLinks=archscapePrivacy|https://example.com/privacy,archscapeTerms|https://example.com/terms`.
- Profile forms (register, update profile, IdP review, update email): group headings sit under a
  divider. A form with many fields (`archscapeProfileTwoColumnsFrom=7` in `login/theme.properties`)
  gets a wider card and two columns once there is room; on narrow screens it stays one column.
  Text areas, multi-selects, radio/checkbox lists and multi-value fields take the full row, as does
  any attribute annotated `archscapeFieldWidth: full` in the realm's user profile.
- Account console: a sidebar with icon links grouped under section headings (collapsible to icons,
  remembered per browser), a quick search (`⌘K` / `Ctrl+K` / `/`) that lists recent pages first, and
  a top bar with the page's breadcrumb, theme toggle and account menu. The shell is centred and
  capped at 76rem.
- Account pages share one structure (`account-ui/src/components/page/`):
  - `Page`: the heading and description. While data loads, a skeleton takes the content's place.
  - `Section`: the nested card, with an optional title, actions, footer and a destructive tone.
    `SectionGroup` puts related sections under one heading.
  - Rows: `SectionRow`, `RowIcon` (the same tile on every list) and `RowText`. `EmptyRow` is the
    empty state, with an optional icon and hint.
  - `FieldRow`: a settings row, with the label on the left and the control on the right; stacked on
    narrow screens.
  - `SaveBar`: Save and Cancel, sticky at the bottom of the form and enabled only when something has
    changed. While there are unsaved edits, `useUnsavedChanges` asks before the page is left.

### Messages

The two kinds of message files use different syntax, because they are read differently:

- `login/` and `email/` go through Java's MessageFormat: placeholders are `{0}`, and an apostrophe
  is written twice (`won''t`). A single `'` starts a quoted run, so `won't` prints "wont" and any
  `{0}` after it is never filled in.
- `account/` is read raw by the account console (i18next): placeholders are `{{name}}` or `{{0}}`,
  and an apostrophe is a plain `'`. The account theme inherits Keycloak's `keycloak.v3` messages, so
  its files only hold Archscape's own strings and the few overrides it needs.

All three themes inherit Keycloak's messages, which change with each release, so Archscape's files
hold only its own keys and deliberate overrides: a full copy goes stale (Keycloak 26.8 dropped the
`{0}` from `webauthn-error-registration`, so an old copy showed a literal "{0}"). Chinese is the
exception: Keycloak ships `zh_Hans`/`zh_Hant`, Archscape `zh_CN`/`zh_TW`, so those mirror Keycloak's text.

`tests/messages.test.js` checks this against the Keycloak jars in `../lib`: what the server sends
for each account language against the parameters the console passes, and that the login and email
files override nothing beyond the listed exceptions. It is skipped when the jars are not there.

## Build JAR

- Ensure that Java (`java -version`) and Maven (`mvn -version`) are installed on your machine.
- Run `npm run package`. Maven packages `archscape/` straight into `target/archscape-<version>.jar` (no manual copy).

## Use Theme with Docker (Docker Compose)

This Docker Compose file assumes that `archscape-26.3.3-RC2.jar` is in the same directory as `docker-compose.yml`. If it is in a different folder, please adjust the paths accordingly.

Or you can go to `docker` folder and then run `docker compose up -d`. It will run docker for you.

If you want to use email functionaly in local development you can use config below for testing.

<http://localhost:5000> to go to Web Email Client

```txt
From: auth@local.com
From display name: Your App Name
Host: host.docker.internal
Port: 2525


*Note: Make sure your admin user in Master real have an email (you can use random email on local development)

```

```docker-compose
services:
  keycloak:
    image: quay.io/keycloak/keycloak:26.0.0
    container_name: keycloak
    volumes:
      - ./archscape-26.3.3-RC2.jar:/opt/keycloak/providers/archscape-26.3.3-RC2.jar
    environment:
      KEYCLOAK_ADMIN: admin
      KEYCLOAK_ADMIN_PASSWORD: admin123
    ports:
      - "8080:8080"
    command:
      - start-dev
      - --features=preview
  smptpdev:
    image: rnwood/smtp4dev
    container_name: smptpdev
    ports:
      - "5000:80"
      - "2525:25"
```

## Preview Page

### Login Admin Page

![Login Admin Page](./public/login_admin.png)

### Login User Page

![Login User Page](./public/login_user.png)

### Forgot Password Page

![Login Forgot Password Page](./public/login_forgot_password.png)

For the Register, forgot password, and others, you can try it out by yourself.
