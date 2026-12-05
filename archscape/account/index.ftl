<!doctype html>
<#--
  Archscape account console: a React + Tailwind + shadcn/ui app (source in /account-ui), with
  the same pages, routes and environment as Keycloak's own console (keycloak.v3), and no
  PatternFly. `vp build account-ui` writes the bundle and .vite/manifest.json to
  resources/, and Keycloak passes the manifest's entry here as entryScript/entryStyles.

  Variables added after 26.3 have fallbacks, so the same file works on 26.3 to 26.8+.
-->
<#-- Keycloak 26.6+ passes localeDir; older 26.x falls back to the RTL languages this theme ships. -->
<#assign pageDir = localeDir!((["ar", "fa", "he", "ur"]?seq_contains(locale?split("-")[0]))?then("rtl", "ltr"))>
<#assign darkModeEnabled = darkMode!true>
<html lang="${locale}" dir="${pageDir}">
  <head>
    <meta charset="utf-8">
    <link rel="icon" type="${properties.favIconType!'image/svg+xml'}" href="${resourceUrl}${properties.favIcon!'/favicon.svg'}">
    <link rel="apple-touch-icon" href="${resourceUrl}/apple-touch-icon.png">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light${darkModeEnabled?then(' dark', '')}">
    <meta name="description" content="${properties.description!'The Account Console is a web-based interface for managing your account.'}">
    <#-- An attribute, so FreeMarker's HTML escaping keeps any realm name intact. -->
    <meta name="archscape-realm" content="${realm.displayName!realm.name}">
    <title>${properties.title!'Account Management'}</title>
    <#if darkModeEnabled>
      <#-- Before first paint: the light/dark choice shared with the login pages, else the OS. -->
      <script>
        (function () {
          var stored = null;
          try { stored = localStorage.getItem("theme"); } catch (e) {}
          var dark = stored ? stored === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
          document.documentElement.classList.toggle("dark", dark);
          document.documentElement.style.colorScheme = dark ? "dark" : "light";
        })();
      </script>
    </#if>
    <#-- keycloak-js needs Web Crypto (PKCE); outside a secure context Keycloak provides a shim. -->
    <#if (isSecureContext??) && !isSecureContext>
      <script type="module" src="${resourceCommonUrl}/vendor/web-crypto-shim/web-crypto-shim.js"></script>
    </#if>
    <#if entryStyles?has_content>
      <#list entryStyles as style>
        <link rel="stylesheet" href="${resourceUrl}/${style}">
      </#list>
    </#if>
    <#if properties.styles?has_content>
      <#list properties.styles?split(' ') as style>
        <link rel="stylesheet" href="${resourceUrl}/${style}">
      </#list>
    </#if>
    <#if entryScript?has_content>
      <script type="module" src="${resourceUrl}/${entryScript}"></script>
    </#if>
    <#if properties.scripts?has_content>
      <#list properties.scripts?split(' ') as script>
        <script type="module" src="${resourceUrl}/${script}"></script>
      </#list>
    </#if>
    <#-- No entryImports preloads: Keycloak passes the manifest's chunk keys ("_x.js"), not file
         paths, so they would 404. The entry script imports its chunks itself. -->
  </head>
  <body data-page-id="account">
    <div id="app"></div>
    <noscript>JavaScript is required to use the Account Console.</noscript>
    <script id="environment" type="application/json">
      {
        "serverBaseUrl": "${serverBaseUrl}",
        "authUrl": "${authUrl}",
        "authServerUrl": "${authServerUrl}",
        "realm": "${realm.name}",
        "clientId": "${clientId}",
        "resourceUrl": "${resourceUrl}",
        "logo": "${properties.logo!""}",
        "logoUrl": "${properties.logoUrl!""}",
        "darkMode": ${darkModeEnabled?c},
        "baseUrl": "${baseUrl}",
        "locale": "${locale}",
        "referrerName": "${referrerName!""}",
        "referrerUrl": "${referrer_uri!""}",
        "features": {
          "isRegistrationEmailAsUsername": ${realm.registrationEmailAsUsername?c},
          "isEditUserNameAllowed": ${realm.editUsernameAllowed?c},
          "isInternationalizationEnabled": ${realm.isInternationalizationEnabled()?c},
          "isLinkedAccountsEnabled": ${(isLinkedAccountsEnabled!realm.identityFederationEnabled)?c},
          "isMyResourcesEnabled": ${(realm.userManagedAccessAllowed && isAuthorizationEnabled)?c},
          "isViewOrganizationsEnabled": ${(isViewOrganizationsEnabled!false)?c},
          "deleteAccountAllowed": ${(deleteAccountAllowed!false)?c},
          "updateEmailFeatureEnabled": ${(updateEmailFeatureEnabled!false)?c},
          "updateEmailActionEnabled": ${(updateEmailActionEnabled!false)?c},
          "isViewApplicationsEnabled": ${(isViewApplicationsEnabled!true)?c},
          "isViewGroupsEnabled": ${(isViewGroupsEnabled!false)?c},
          "isOid4VciEnabled": ${(isOid4VciEnabled!false)?c}
        },
        "scope": "${scope!""}"
      }
    </script>
  </body>
</html>
