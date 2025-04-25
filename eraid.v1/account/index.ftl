<!doctype html>
<html lang="${locale}">

<head>
  <meta charset="utf-8">
  <base href="${resourceUrl}/">
  <link rel="icon" type="${properties.favIconType!'image/svg+xml'}"
    href="${resourceUrl}${properties.favIcon!'/favicon.svg'}">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${properties.description!'The account ui is a web-based management interface.'}">
  <title>${properties.title!'account Management'}</title>
  <script type="importmap">
      {
        "imports": {
          "react": "${resourceCommonUrl}/vendor/react/react.production.min.js",
          "react/jsx-runtime": "${resourceCommonUrl}/vendor/react/react-jsx-runtime.production.min.js",
          "react-dom": "${resourceCommonUrl}/vendor/react-dom/react-dom.production.min.js"
        }
      }
    </script>
  <#if devServerUrl?has_content>
    <script type="module">
      import { injectIntoGlobalHook } from "${devServerUrl}/@react-refresh";

      injectIntoGlobalHook(window);
      window.$RefreshReg$ = () => { };
      window.$RefreshSig$ = () => (type) => type;
    </script>
    <script type="module">
      import { inject } from "${devServerUrl}/@vite-plugin-checker-runtime";

      inject({
        overlayConfig: {},
        base: "/",
      });
    </script>
    <script type="module" src="${devServerUrl}/@vite/client"></script>
    <script type="module" src="${devServerUrl}/src/main.tsx"></script>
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
    <#if entryImports?has_content>
      <#list entryImports as import>
        <link rel="modulepreload" href="${resourceUrl}/${import}">
      </#list>
    </#if>

    <style type="text/css">
      @media (min-width: 769px) {
        .bg-body {
          background-image: url("${resourceUrl}/background_white.png");
          background-repeat: no-repeat;
          background-size: cover;
          background-position: center;
          background-attachment: fixed;
          min-height: 100vh;
        }
      }
    </style>
  </head>
  <body class="bg-body" style="overflow: overlay;">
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
        "baseUrl": "${baseUrl}",
        "locale": "${locale}",
        "referrerName": "${referrerName!""}",
        "referrerUrl": "${referrer_uri!""}",
        "features": {
          "isRegistrationEmailAsUsername": ${realm.registrationEmailAsUsername?c},
          "isEditUserNameAllowed": ${realm.editUsernameAllowed?c},
          "isInternationalizationEnabled": ${realm.isInternationalizationEnabled()?c},
          "isLinkedAccountsEnabled": ${realm.identityFederationEnabled?c},
          "isMyResourcesEnabled": ${(realm.userManagedAccessAllowed && isAuthorizationEnabled)?c},
          "isViewOrganizationsEnabled": ${isViewOrganizationsEnabled?c},
          "deleteAccountAllowed": ${deleteAccountAllowed?c},
          "updateEmailFeatureEnabled": ${updateEmailFeatureEnabled?c},
          "updateEmailActionEnabled": ${updateEmailActionEnabled?c},
          "isViewGroupsEnabled": ${isViewGroupsEnabled?c},
          "isOid4VciEnabled": ${isOid4VciEnabled?c}
        }
      }
    </script>
  </body>
</html>