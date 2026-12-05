<#import "field.ftl" as field>
<#import "footer.ftl" as loginFooter>
<#import "alert.ftl" as loginAlert>
<#macro username>
  <#-- The account being signed in to, as a chip with a "change account" action (restarts the flow). -->
  <#assign attempted = (auth.attemptedUsername!'')?trim>
  <div id="kc-username" class="kc-identity">
    <span class="kc-identity-avatar" aria-hidden="true">${attempted?has_content?then(attempted[0]?upper_case, '?')}</span>
    <input id="kc-attempted-username" class="kc-identity-name" value="${auth.attemptedUsername}" readonly
           aria-label="<#if !realm.loginWithEmailAllowed>${msg("username")}<#elseif !realm.registrationEmailAsUsername>${msg("usernameOrEmail")}<#else>${msg("email")}</#if>">
    <a id="reset-login" class="kc-identity-action" href="${url.loginRestartFlowUrl}"
       aria-label="${msg('restartLoginTooltip')}" title="${msg('restartLoginTooltip')}">
      <svg class="size-4" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
      <span class="sr-only sm:not-sr-only">${msg("archscapeChangeAccount")}</span>
    </a>
  </div>
</#macro>

<#macro registrationLayout bodyClass="" displayInfo=false displayMessage=true displayRequiredFields=false>
<!DOCTYPE html>
<html <#if realm.internationalizationEnabled>lang="${locale.currentLanguageTag}" dir="${((locale.rtl)!false)?then('rtl','ltr')}"<#else>lang="en" dir="ltr"</#if>>

<head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
    <meta name="robots" content="noindex, nofollow">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light${(darkMode!true)?then(' dark', '')}">
    <#if darkMode!true>
    <#-- Classic, blocking script: applies the stored/OS light or dark mode before first paint. -->
    <script src="${url.resourcesPath}/js/theme.js"></script>
    </#if>
    
    <#if properties.meta?has_content>
        <#list properties.meta?split(' ') as meta>
            <meta name="${meta?split('==')[0]}" content="${meta?split('==')[1]}"/>
        </#list>
    </#if>
    <title>${msg("loginTitle",(realm.displayName!''))}</title>
    <link rel="icon" href="${url.resourcesPath}/img/favicon.svg" />
    <link rel="apple-touch-icon" href="${url.resourcesPath}/img/apple-touch-icon.png" />
    <#if properties.stylesCommon?has_content>
        <#list properties.stylesCommon?split(' ') as style>
            <link href="${url.resourcesCommonPath}/${style}" rel="stylesheet" type="text/css" />
        </#list>
    </#if>
    <#if properties.styles?has_content>
        <#list properties.styles?split(' ') as style>
            <link href="${url.resourcesPath}/${style}" rel="stylesheet" type="text/css" />
        </#list>
    </#if>
    <script type="importmap">
        {
            "imports": {
                "rfc4648": "${url.resourcesCommonPath}/vendor/rfc4648/rfc4648.js"
            }
        }
    </script>
    <#if properties.scripts?has_content>
        <#list properties.scripts?split(' ') as script>
            <script src="${url.resourcesPath}/${script}" type="text/javascript"></script>
        </#list>
    </#if>
    <#if scripts??>
        <#list scripts as script>
            <script src="${script}" type="text/javascript"></script>
        </#list>
    </#if>
    <#-- Draws shadcn-style dropdowns over the native selects (they still submit). -->
    <script defer src="${url.resourcesPath}/js/select.js"></script>
    <script type="module" src="${url.resourcesPath}/js/passwordVisibility.js"></script>
    <script type="module">
      import { startSessionPolling } from "${url.resourcesPath}/js/authChecker.js";

      startSessionPolling(
        "${url.ssoLoginInOtherTabsUrl?no_esc}"
      );
    </script>
    <#if authenticationSession?? && authenticationSession.authSessionIdHash?? &&
      authenticationSession.authSessionIdHash?has_content>
      <script type="module">
        import { checkAuthSession } from "${url.resourcesPath}/js/authChecker.js";

        checkAuthSession(
          "${authenticationSession.authSessionIdHash}"
        );
      </script>
    </#if>
</head>

<body id="keycloak-bg-custom" class="kc-body${bodyClass?has_content?then(' ' + bodyClass, '')}">
  <a href="#kc-card" class="kc-skip-link">${msg("archscapeSkipToContent")}</a>
  <div class="kc-shell">
    <#-- Top bar: brand on the start side, display controls on the end side (Cloudflare dashboard style). -->
    <header id="kc-header-custom" class="kc-topbar">
      <div class="kc-brand">
        <img src="${url.resourcesPath}/img/mark.svg" alt="" class="kc-mark size-5 shrink-0" />
        <span class="truncate">${kcSanitize(msg("loginTitleHtml",(realm.displayNameHtml!'')))?no_esc}</span>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <#if realm.internationalizationEnabled  && locale.supported?size gt 1>
          <label for="login-select-toggle" class="sr-only">${msg("languages")}</label>
          <div class="kc-locale">
            <svg class="kc-locale-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
            <select
              class="kc-select kc-select-compact"
              id="login-select-toggle"
              onchange="if (this.value) window.location.href=this.value"
            >
              <#list locale.supported?sort_by("label") as l>
                <option
                  value="${l.url}"
                  ${(l.languageTag == locale.currentLanguageTag)?then('selected','')}
                >
                  ${l.label}
                </option>
              </#list>
            </select>
          </div>
        </#if>
        <#if darkMode!true>
          <button type="button" id="kc-theme-toggle" class="btn btn-ghost btn-icon kc-icon-button"
                  aria-pressed="false" aria-label="${msg("archscapeDarkMode")}" title="${msg("archscapeDarkMode")}">
            <svg class="size-4 dark:hidden" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
            <svg class="size-4 hidden dark:block" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
          </button>
        </#if>
      </div>
    </header>

    <div class="kc-stage">
      <#-- Dashed guide lines frame the card, with a small node at each corner. -->
      <div class="kc-frame">
        <span class="kc-frame-node kc-frame-node-ts" aria-hidden="true"></span>
        <span class="kc-frame-node kc-frame-node-te" aria-hidden="true"></span>
        <span class="kc-frame-node kc-frame-node-bs" aria-hidden="true"></span>
        <span class="kc-frame-node kc-frame-node-be" aria-hidden="true"></span>

        <#-- Signing in to the admin console: marked, so it is not mistaken for an app's sign-in. -->
        <#assign adminConsole = (client.clientId)! == "security-admin-console">
        <div class="kc-card-shell"<#if adminConsole> data-admin</#if>>
        <main id="kc-card" class="kc-card" tabindex="-1">
          <div class="kc-heading">
            <div class="kc-heading-top">
              <img src="${url.resourcesPath}/img/mark.svg" alt="" class="kc-mark kc-logo" />
              <#if adminConsole>
                <span id="kc-admin-badge" class="kc-badge kc-badge-warning">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
                  ${msg("archscapeAdminConsole")}
                </span>
              </#if>
            </div>
            <h1 class="kc-title" id="kc-page-title-custom"><#nested "header"></h1>
          </div>

          <div id="main-body">
            <#if !(auth?has_content && auth.showUsername() && !auth.showResetCredentials())>
                <#if displayRequiredFields>
                    <p class="mb-4 text-sm text-muted-foreground">
                        <span class="text-red-600" aria-hidden="true">*</span> ${msg("requiredFields")}
                    </p>
                </#if>
            <#else>
                <#if displayRequiredFields>
                    <p class="mb-4 text-sm text-muted-foreground">
                        <span class="text-red-600" aria-hidden="true">*</span> ${msg("requiredFields")}
                    </p>
                </#if>
                <div class="mb-5">
                  <#nested "show-username">
                  <@username />
                </div>
            </#if>

            <#-- App-initiated actions should not see warning messages about the need to complete the action -->
            <#-- during login.                                                                               -->
            <#if displayMessage && message?has_content && (message.type != 'warning' || !isAppInitiatedAction??)>
                <@loginAlert.alert message=message />
            </#if>

            <div><#nested "form"></div>

            <#if auth?has_content && auth.showTryAnotherWayLink()>
              <form id="kc-select-try-another-way-form" class="mt-4 text-center text-sm" action="${url.loginAction}" method="post" novalidate="novalidate">
                  <input type="hidden" name="tryAnotherWay" value="on"/>
                  <a id="try-another-way" href="javascript:document.forms['kc-select-try-another-way-form'].submit()">
                    ${kcSanitize(msg("doTryAnotherWay"))?no_esc}
                  </a>
              </form>
            </#if>
          </div>
          <div>
            <#nested "socialProviders">
          </div>

          <#if displayInfo>
            <div id="kc-info" class="kc-info">
                <div id="kc-info-wrapper">
                    <#nested "info">
                </div>
            </div>
          </#if>
        </main>
        </div>
      </div>
    </div>

    <@loginFooter.content/>
  </div>
</body>
</html>
</#macro>
