# Changelog

## 26.8.2

- **Version 26.8.2** in `pom.xml`; the jar is now `archscape-26.8.2.jar`.
- **`example/`** runs Keycloak 26.8.2 with the built jar (`example/archscape-26.8.2.jar`),
  uses `KC_BOOTSTRAP_ADMIN_*` in place of the deprecated `KEYCLOAK_ADMIN*`, and moves the
  smtp4dev web UI to port 5050 (5000 is taken by AirPlay Receiver on macOS).
- **Sample realm:** the example imports `example/archscape-realm-sample.json` on first start: realm
  `theme` with registration, terms, passkeys, a GitHub button, four languages, a grouped user profile,
  the `demo` / `demo123` user and the Acme and Globex organizations. Its mail goes to the example's
  smtp4dev.
- **README** rewritten: features, screenshots, compatibility, install, configuration and
  development, with the deeper notes folded away. 22 new screenshots at 2× resolution as WebP
  (26–88 KB each) in `.github/screenshots/`, replacing the four PNGs in `public/`.
- **README: "Make it your brand"**: where the name, logo, favicons, colours and footer come from, and
  how to replace each, including the dark-mode inversion of the logo.
- **README** says the account console is built on Keycloak's `keycloak.v3` account theme and keeps
  its 26.8.2 structure.
- **Removed unused images**: `common/resources/public/archscape_black.svg`,
  `login/resources/img/question.svg` and `welcome/resources/background_white.png` (the jar drops
  from 592 KB to 528 KB).
- **`compat/`:** test users now get the realm's default roles (the realm import gave them none,
  so the account console's API calls failed with 401).

## Unreleased — compatibility tests on Keycloak 26.0 to 26.8

- **`compat/`:** a Docker Compose setup running Keycloak 26.0.8, 26.2.5, 26.4.7, 26.6.4,
  26.7.2 and 26.8.2 side by side with Mailpit, a shared test realm, and `node compat/run.mjs`,
  which runs 16 smoke checks per version: sign-in and its assets, three languages, errors,
  registration, password reset, consent, sign-out, OTP, authenticator and passkey setup,
  required actions, emails, the device flow, passkey sign-in and the account console, plus a
  scan of the server log. All six pass. See `compat/README.md`.
- **Fixed on older releases:**
  - Passkey sign-in (`passkeys.ftl`) failed with a server error on Keycloak 26.4 and 26.6,
    which don't send `authenticatorAttachment` or `mediation`; both now have defaults.
  - Passkey registration (`webauthn-register.ftl`) failed on 26.6 and older, which don't send
    `residentKey`; it now has a default.
  - The language menu showed a bare "id" on 26.4 and older, which have no Indonesian; it now
    reads "Indonesian (Bahasa Indonesia)" ("Bahasa Indonesia" on Indonesian pages).

## Unreleased — Indonesian

- **Indonesian (`id`)** on the sign-in pages, emails, account console and admin console
  (`locales` in the account, admin and email `theme.properties`; the login theme inherits
  base's list). Keycloak ships Indonesian from 26.6 (26.4 and older have none, so there only
  Archscape's own strings are translated). Its Indonesian covers almost every string, so
  Archscape adds:
  - its own keys (sign-in page labels, account console navigation and search);
  - the strings Keycloak hasn't translated yet (some passkey errors, account notification
    emails, ending an application session);
  - everyday words for the labels, titles and short messages on these pages: "email" for
    "surel", "masuk"/"keluar" for "log masuk"/"log keluar", "perangkat" for "peranti", and
    no « ». The user is addressed as "Anda", as in Keycloak's text. Long instructions and
    email bodies keep Keycloak's wording.
- **Tests:** an Indonesian override of a Keycloak key is allowed only while Keycloak's text
  still uses one of those words (or for the passkey names and the authenticator setup
  heading), so an override goes once Keycloak fixes its wording. Archscape's own Indonesian
  must not use them, and names the two passkey types the same on login and in the console.

## Unreleased — account console rebuild, no PatternFly

The account console is rebuilt as a React + Tailwind CSS + [shadcn/ui](https://ui.shadcn.com)
app, and PatternFly is gone from both the login and the account theme.

### Account console

- **Source in `account-ui/`, built into `archscape/account/resources/`** with
  `vp build account-ui`. Keycloak finds the bundle through
  `.vite/manifest.json`, as it does for its own console.
- **Same structure as Keycloak 26.8.2's console (`keycloak.v3`):**
  - The navigation comes from `content.json` with the same paths.
  - The same environment and feature flags hide pages a realm doesn't enable.
  - Pages: personal info, signing in, device activity, linked accounts,
    applications, verifiable credentials, groups, organizations and resources
    (with sharing, permission requests and editing shares).
  - The same Account REST API calls, keycloak-js sign-in (PKCE) and message
    bundles. Strings come from Keycloak's account messages, so every language
    Keycloak ships is translated.
- **Components:** shadcn/ui (Radix) components in `account-ui/src/components/ui`,
  `lucide-react` icons and `sonner` toasts. No PatternFly CSS, fonts or icons, and
  no vendored React import map.
- **Layout:** a header with the realm name, a back link to the referring app, a
  light/dark toggle and a user menu; a sidebar on wide screens and a slide-out
  menu on narrow ones.
- **User profile form:** renders every attribute type Keycloak's console supports
  (text, textarea, select, multiselect, radio, checkbox, multi-value) in its
  attribute groups. Server validation errors show under the field they belong to.
- **Light/dark:** follows the OS until the user picks a mode, and shares the
  `theme` choice in `localStorage` with the login pages.
- **RTL:** `dir` follows the language, and the layout uses logical properties.
- **`index.ftl`:** passes the same environment as `keycloak.v3`. Variables added
  after 26.3 have fallbacks, so it also runs on older 26.x.
- **New message keys** (`archscapeDarkMode`, `archscapeLoading`, `archscapeNavigation`,
  `archscapeOpenNavigation`, `archscapePreviousPage`, `archscapeNextPage`,
  `archscapeClearSearch`, `archscapeRemove`, `archscapeNoResources`), translated in all 30
  account languages. Keycloak 26.8.2 ships no strings for the verifiable
  credentials page, so English ones were added to `messages_en`.
- **Removed:** the prebuilt PatternFly bundle, its fonts and `css/account.css`.

### Cleanup

- Every remaining `.ftl` file is one Keycloak renders or one a template imports
  (checked against the 26.8.2 theme JAR), so none was removed.
- Removed files nothing references:
  - `login/resources/img/background_white.png` (the old polygon background; the
    welcome theme keeps its own copy) and `login/resources/img/hero-pattern.svg`.
  - `common/resources/README.md`, a one-line placeholder.

### Shared design tokens

- The colour, radius and font tokens moved from `tailwind.css` to
  `archscape/common/resources/css/theme.css`. Both the login CSS and the account
  console import it, so the two themes can't drift apart.
- Added shadcn's variable names (`--primary`, `--primary-foreground`,
  `--secondary`, `--popover`, …) on top of the existing tokens. `--primary` is
  Archscape's brand blue.

### Login theme

- **No PatternFly left:**
  - The password show/hide button uses Archscape's own `passwordVisibility.js` and
    two Lucide icons, instead of Keycloak's script and PatternFly icon classes.
    Its label says what the next click does ("Show password" / "Hide password").
  - The required-field markers in `login-config-totp.ftl` use theme classes.

### Build and tests

- `npm run build` builds both the login CSS and the account console;
  `npm run dev:account` watches the console. `npm run verify` and
  `npm run package` include it.
- New tests:
  - Account console helpers and the user-profile form fields.
  - The bundle's manifest entry, the `content.json` navigation and the
    `index.ftl` environment and fallbacks.
  - No PatternFly in the login or account theme.
  - The Archscape message keys in every account language.

### Verified

- **Keycloak 26.8.2** (Docker), with groups, an organization and user-managed
  access turned on:
  - Every page in light and dark, at 1280px and 360px, in en, de and ar (RTL).
  - Saving the profile, a server validation error on a field, expanding an
    application, sharing and un-sharing a resource, signing out of all devices
    (confirmation), the user menu and the light/dark toggle.
  - No console errors, no failed requests and no untranslated keys.
- **Keycloak 26.2.5** (Docker): every page loads, which checks the `index.ftl`
  fallbacks for older 26.x.
- **Login password toggle:** input type, label and icon switch on click and on
  Enter.

### Not verified / known limits

- **Your own Keycloak 26.3.2:** not tested against it; 26.2.5 and 26.8.2 were.
- **Accessibility:** no contrast or keyboard audit of the new console yet. The
  components are Radix-based (keyboard and ARIA built in), but this wasn't checked
  page by page.
- **Custom `content.json` modules:** Keycloak's console can load a page from a
  custom JS module through the vendored React import map. Archscape bundles React
  and has no import map, so a custom module only works if it brings its own
  React.
- **Verifiable credentials strings:** English only, because Keycloak doesn't ship
  them.
- **Welcome theme:** `welcome/index.ftl` still uses PatternFly classes. It's
  outside this scope.
- **Real devices:** screen readers and real phones weren't tested; mobile was
  checked at a 360px viewport.

## Unreleased — visual refresh

A layout and styling refresh of the Archscape login and account themes in a shadcn/ui
style, with Cloudflare dashboard restraint. Flows, form field names and ids, and
Keycloak attributes are unchanged. Every user-facing string still comes from
Keycloak's message bundles.

Before/after screenshots are kept locally in `docs/screenshots/` (git-ignored).

### Design tokens

- All colours, radii and the font are CSS variables in
  `archscape/common/resources/css/tailwind.css`, with a light set (`:root`) and a dark
  set (`.dark`).
  - Neutrals, radius scale and card come from shadcn/ui's neutral theme
    ([ui.shadcn.com/docs/theming](https://ui.shadcn.com/docs/theming)).
  - The page canvas and status colours come from Cloudflare Kumo
    ([kumo-ui.com/colors](https://kumo-ui.com/colors)).
  - The accent is Archscape's existing blue (`#2270ee`).
- The Tailwind palette the templates already use (`brand-*`, `gray-*`, `red-*`)
  now points at these tokens, so existing utility classes follow light and dark
  mode without template rewrites.
- One deliberate deviation from shadcn: input borders are darker
  (`oklch(0.64 0 0)` light, `oklch(0.52 0 0)` dark). Shadcn's `0.922` is about
  1.2:1 against white, and WCAG 1.4.11 needs 3:1.
- The font is the system UI stack instead of Quicksand from Google Fonts. This
  removes an external request, and Quicksand has no Arabic or CJK glyphs. To bring
  it back, change `--font-sans`.

### Login theme

- **Layout (`template.ftl`):**
  - Single centred card with the realm name and logo above it.
  - The language picker sits next to the realm name, with a light/dark toggle
    beside it.
  - Plain canvas background instead of the polygon image.
- **Components:**
  - shadcn-sized inputs (36px, 1px border, 3px focus ring).
  - Buttons: one primary per screen; primary actions fill their row.
  - Full-width outline buttons for identity providers, behind an
    "Or sign in with" divider.
  - One link colour throughout.
  - Alerts in the shadcn Alert style, tinted per status.
- **Shared classes:**
  - `buttons.ftl` and the inline buttons in a few templates use shared `btn`
    classes (`btn-primary`, `btn-outline`, `btn-destructive`).
  - Button rows use `kc-actions`.
- **Light/dark toggle:** follows the OS until the user picks a mode. The choice is
  saved in `localStorage` under `theme`, the same key and values the account
  console uses, so the two stay in sync. It's a toggle button
  (`aria-pressed`) labelled by the new message key `archscapeDarkMode`, translated in
  all 31 of the theme's login message files. It's hidden when a realm turns dark
  mode off.
- **Destructive confirmations:** "Delete account" and "Delete credential" now use
  a red confirm button.
- **Keycloak base templates Archscape doesn't override** (for example the logout
  confirmation) are styled through the `kcButton*` properties in
  `login/theme.properties`.
- **Fixes:**
  - Removed the hardcoded "Auth" heading. The page title is now the only heading
    (`<h1>`).
  - Fixed the mismatched `<h2>…</h1>` tags, a stray quote in `kc-info-wrapper`,
    and an unclosed `<div>` in the attempted-username row.
  - Footer: dropped the untranslated "All Rights Reserved." and the misspelled
    fallback. It now shows only "© year realm".
  - Recovery codes: removed the hardcoded "Warning alert" text. The warning is a
    standard `alert-warning`.
  - TOTP QR code: the alt text uses `loginTotpStep2`, as Keycloak's own theme
    does.
  - OAuth grant: the client logo is decorative (`alt=""`), because the client name
    is shown next to it.
  - Identity-provider icons: removed duplicate `id="title"` elements and made them
    follow the text colour, so they show in dark mode.
- **Accessibility:**
  - Field errors are linked with `aria-describedby`.
  - `aria-invalid` is always `true` or `false`.
  - Visible focus on every control.
  - `prefers-reduced-motion` is respected.
  - Physical `ml`/`pl`/`text-left` utilities became logical (`ms`/`ps`/`text-start`)
    so RTL mirrors correctly.

### Account console

- Restyled the prebuilt PatternFly bundle with `css/account.css`. Replaced by the
  React + shadcn/ui console above.

### Keycloak 26+ compatibility

| Change                                                                                   | Keycloak release | What Archscape does now                                                                                                                                           |
| ---------------------------------------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dark mode, with a `darkMode` switch per theme or realm                                   | 26.1             | `darkMode=true` in `login/theme.properties`. The template emits `color-scheme` and toggles `.dark` from `prefers-color-scheme` only when `darkMode` is on.        |
| `locale` user-profile attribute appears in forms                                         | 26.x             | Rendered as a hidden field that follows the language picker, as in Keycloak's own `user-profile-commons.ftl`. It used to show up as a text box labelled "locale". |
| OTP inputs use `inputmode=numeric` and `autocomplete=one-time-code`                      | 26.4             | Applied to `login-otp.ftl` and `login-config-totp.ftl`.                                                                                                           |
| RTL support in the Account UI                                                            | 26.6             | `dir` on `<html>` in both themes. `localeDir` is used when Keycloak provides it, with a fallback for older 26.x.                                                  |
| Redesigned identity-provider buttons; themes overriding `social-providers.ftl` may break | 26.8.0           | Archscape's override is self-contained. Checked on 26.8.2.                                                                                                        |
| Message keys no longer render HTML in the login theme                                    | 26.5             | No change needed; Archscape's strings are plain text.                                                                                                             |

Sources:

- [Release notes](https://www.keycloak.org/docs/latest/release_notes/index.html)
- [Upgrading guide](https://www.keycloak.org/docs/latest/upgrading/index.html)
- [Theme customisation](https://www.keycloak.org/ui-customization/themes)
- [GitHub releases](https://github.com/keycloak/keycloak/releases)

### Verified

- **Keycloak 26.8.2** (Docker) with en, de and ar (RTL); light and dark; 1280px
  and 360px. 15 pages:
  - login, login error, register, register errors, forgot password
  - OTP setup, passkey setup, update password, update profile
  - error page, logout confirmation
  - account home, personal info, signing in, device activity
- **Keycloak 26.3.2** (local install): login and login error in light and dark.
- No console errors and no missing-message markers (`??key??`). The only console
  error is the 400 that Keycloak itself returns for the error-page scenario.
- Text contrast meets WCAG AA (4.5:1, or 3:1 for large text) and field outlines
  meet 3:1, in light and dark.
- The Tab order follows the visual order, with a visible focus ring on every stop.
- `npm run verify`: format, lint, 120 tests and build all pass.

### Not verified / known limits

- **Indonesian (`id`):** see "Indonesian" above; Keycloak ships Indonesian from 26.6, and
  it's now supported and checked in a live flow.
- **OTP and passkey sign-in:** only the setup pages were rendered. Signing in with
  an existing OTP device or passkey, WebAuthn errors, recovery-code entry, IdP
  linking, terms and the OAuth grant screen were styled but not reached in a live
  flow.
- **Welcome theme:** `welcome/index.ftl` has hardcoded strings. It's outside this
  scope and unchanged.
- **Real devices:** screen readers and real mobile devices weren't tested; mobile
  was checked at a 360px viewport.
