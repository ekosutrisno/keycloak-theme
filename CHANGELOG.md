# Changelog

## Unreleased — visual refresh

A layout and styling refresh of the Secura login and account themes in a shadcn/ui
style, with Cloudflare dashboard restraint. Flows, form field names and ids, and
Keycloak attributes are unchanged. Every user-facing string still comes from
Keycloak's message bundles.

Before/after screenshots are kept locally in `docs/screenshots/` (git-ignored).

### Design tokens

- All colours, radii and the font are CSS variables in
  `secura/common/resources/css/tailwind.css`, with a light set (`:root`) and a dark
  set (`.dark`).
  - Neutrals, radius scale and card come from shadcn/ui's neutral theme
    ([ui.shadcn.com/docs/theming](https://ui.shadcn.com/docs/theming)).
  - The page canvas and status colours come from Cloudflare Kumo
    ([kumo-ui.com/colors](https://kumo-ui.com/colors)).
  - The accent is Secura's existing blue (`#2270ee`).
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
  - Plain canvas background; the polygon image is no longer used, but the file is
    kept.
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
  (`aria-pressed`) labelled by the new message key `securaDarkMode`, translated in
  all 31 of the theme's login message files. It's hidden when a realm turns dark
  mode off.
- **Destructive confirmations:** "Delete account" and "Delete credential" now use
  a red confirm button.
- **Keycloak base templates Secura doesn't override** (for example the logout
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

- New `secura/account/resources/css/account.css`, loaded after the prebuilt bundle
  through `styles=css/account.css`. It re-points the bundle's colours, type,
  radius, inputs and buttons at the same tokens, for both light and the bundle's
  own `pf-v5-theme-dark` mode.
- **Visual changes:**
  - The home banner is a calm card instead of a full-bleed blue block.
  - Sidebar hover is neutral; the accent marks only the active page.
- `index.ftl` sets `dir`, so RTL locales mirror the console.

### Keycloak 26+ compatibility

| Change                                                                                   | Keycloak release | What Secura does now                                                                                                                                              |
| ---------------------------------------------------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dark mode, with a `darkMode` switch per theme or realm                                   | 26.1             | `darkMode=true` in `login/theme.properties`. The template emits `color-scheme` and toggles `.dark` from `prefers-color-scheme` only when `darkMode` is on.        |
| `locale` user-profile attribute appears in forms                                         | 26.x             | Rendered as a hidden field that follows the language picker, as in Keycloak's own `user-profile-commons.ftl`. It used to show up as a text box labelled "locale". |
| OTP inputs use `inputmode=numeric` and `autocomplete=one-time-code`                      | 26.4             | Applied to `login-otp.ftl` and `login-config-totp.ftl`.                                                                                                           |
| RTL support in the Account UI                                                            | 26.6             | `dir` on `<html>` in both themes. `localeDir` is used when Keycloak provides it, with a fallback for older 26.x.                                                  |
| Redesigned identity-provider buttons; themes overriding `social-providers.ftl` may break | 26.8.0           | Secura's override is self-contained. Checked on 26.8.2.                                                                                                           |
| Message keys no longer render HTML in the login theme                                    | 26.5             | No change needed; Secura's strings are plain text.                                                                                                                |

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

- **Indonesian (`id`):** Keycloak ships no Indonesian translations, so it can't be
  tested without adding message files. German stood in as the second locale.
- **OTP and passkey sign-in:** only the setup pages were rendered. Signing in with
  an existing OTP device or passkey, WebAuthn errors, recovery-code entry, IdP
  linking, terms and the OAuth grant screen were styled but not reached in a live
  flow.
- **Account console strings:** the prebuilt bundle (`account/resources/assets`) has
  English strings compiled in ("Home", "Welcome back", "Personal",
  "Account Security", "Light"/"Dark", the footer). A CSS-only change can't
  translate them; that needs the bundle's source.
- **Account console sign-in:** the bundle only checks for an existing session and
  doesn't redirect a signed-out visitor to the login page. This behaviour was
  already there and is unchanged.
- **Welcome theme:** `welcome/index.ftl` has hardcoded strings. It's outside this
  scope and unchanged.
- **Real devices:** screen readers and real mobile devices weren't tested; mobile
  was checked at a 360px viewport.
