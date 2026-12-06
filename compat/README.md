# Compatibility tests

Archscape on six Keycloak 26 releases side by side, each running the same smoke tests.

```bash
docker compose -f compat/compose.yaml up -d     # Keycloak 26.0, 26.2, 26.4, 26.6, 26.7, 26.8 and Mailpit
node compat/run.mjs                             # every version that is running
node compat/run.mjs 26.4 26.8                   # only these
docker compose -f compat/compose.yaml down -v   # stop and remove everything
```

The first start takes a minute or two while each Keycloak imports the test realm. To test a
single release, start only its service, e.g. `docker compose -f compat/compose.yaml up -d kc-26-4`.

## Versions

One release every other minor plus 26.7, the latest patch of each:

| Service   | Keycloak | Port  | Why it's in the set                                         |
| --------- | -------- | ----- | ----------------------------------------------------------- |
| `kc-26-0` | 26.0.8   | 18260 | oldest 26.x; no Indonesian, no passkeys setting             |
| `kc-26-2` | 26.2.5   | 18262 | after 26.1 dark mode; no passkeys setting                   |
| `kc-26-4` | 26.4.7   | 18264 | OTP inputs changed; has the passkeys setting; no Indonesian |
| `kc-26-6` | 26.6.4   | 18266 | after 26.5 plain-text messages; RTL; ships Indonesian       |
| `kc-26-7` | 26.7.2   | 18267 | first to send the newer passkey options                     |
| `kc-26-8` | 26.8.2   | 18268 | the release Archscape is built against                      |

Mailpit catches every email at <http://localhost:18025>.

## What each run checks

On every version, driven over HTTP the way a browser submits the forms:

- the sign-in page, and that every stylesheet and script it loads answers 200;
- German, Arabic (right to left) and Indonesian, and no bare language code in the menu;
- wrong password, registration, forgot password and its email;
- consent, then the sign-out confirmation;
- OTP with two devices: the device picker, page expired, a wrong code, then the second device's code;
- authenticator setup (QR and manual key), completed with a real code;
- passkey registration page and its scripts;
- update password, update profile, email verification and its email;
- device flow (user code page, then sign-in);
- the passkey button on the sign-in page, on releases that have the passkeys setting;
- the account console page and bundle, and its German and Indonesian messages;
- no FreeMarker or theme errors in that run's server log.

Before each version's run, the script puts the test users back as the realm file sets them up
(required actions, consents, sessions, credentials), so runs can be repeated. Set `DEBUG=1` to
print the whole page text when a step fails.

## Test realm

`realm/archscape-compat-realm.json`, imported on first start: realm `archscape-compat` with the
Archscape login, account and email themes, client `compat-app`, and these users, all with the
password `qapass`:

| User               | Set up for                              |
| ------------------ | --------------------------------------- |
| `compat.user`      | plain sign-in, consent, account console |
| `compat.otp`       | two OTP devices, "Phone" and "Laptop"   |
| `compat.totpsetup` | authenticator setup                     |
| `compat.passkey`   | passkey registration                    |
| `compat.pwchange`  | update password                         |
| `compat.profile`   | update profile                          |
| `compat.verify`    | email verification                      |
| `compat.reset`     | forgot password                         |

The Keycloak admin login on these containers is `admin` / `admin`. They're for local testing
only, so their ports listen on 127.0.0.1 alone.

## Not covered

- Signing in with a registered passkey needs a real authenticator, so only the pages and their
  scripts are checked.
- Social sign-in (IdP buttons) needs an identity provider; it isn't set up here.
- Looks: the run checks pages render with the theme, not how they look.
- 26.1, 26.3 and 26.5 aren't run; the releases on either side are.
