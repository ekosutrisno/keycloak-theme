<#import "field.ftl" as field>
<#import "footer.ftl" as loginFooter>
<#import "alert.ftl" as loginAlert>
<#macro username>
  <#assign label>
    <#if !realm.loginWithEmailAllowed>${msg("username")}<#elseif !realm.registrationEmailAsUsername>${msg("usernameOrEmail")}<#else>${msg("email")}</#if>
  </#assign>
  <@field.group name="username" label=label>
    <div class="flex items-center gap-2">
      <div class="w-full">
          <input id="kc-attempted-username" value="${auth.attemptedUsername}" readonly>
      </div>
      <div>
        <button id="reset-login" class="btn btn-outline" type="button"
              aria-label="${msg('restartLoginTooltip')}" onclick="location.href='${url.loginRestartFlowUrl}'">
            <span class="kc-tooltip-text">${msg("restartLoginTooltip")}</span>
        </button>
      </div>
    </div>
    </@field.group>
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
    <script>
      (function () {
        var query = window.matchMedia("(prefers-color-scheme: dark)");
        function apply() { document.documentElement.classList.toggle("dark", query.matches); }
        apply();
        query.addEventListener("change", apply);
      })();
    </script>
    </#if>
    
    <#if properties.meta?has_content>
        <#list properties.meta?split(' ') as meta>
            <meta name="${meta?split('==')[0]}" content="${meta?split('==')[1]}"/>
        </#list>
    </#if>
    <title>${msg("loginTitle",(realm.displayName!''))}</title>
    <link rel="icon" href="${url.resourcesPath}/img/favicon.svg" />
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

<body id="keycloak-bg-custom">
  <div class="min-h-svh flex flex-col items-center justify-center gap-6 p-4 sm:p-6 md:p-10">
    <div class="w-full max-w-sm flex flex-col gap-6">
      <header id="kc-header-custom" class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-2 min-w-0 font-semibold text-base text-foreground">
          <img src="${url.resourcesPath}/img/favicon.svg" alt="" class="size-6 shrink-0" />
          <span class="truncate">${kcSanitize(msg("loginTitleHtml",(realm.displayNameHtml!'')))?no_esc}</span>
        </div>
        <#if realm.internationalizationEnabled  && locale.supported?size gt 1>
          <select
            class="kc-select w-auto! min-h-8! py-1! text-sm"
            aria-label="${msg("languages")}"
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
        </#if>
      </header>
    <main id="kc-card" class="kc-card">
      <div class="mb-6 text-center">
        <h1 class="text-xl font-semibold tracking-tight text-card-foreground" id="kc-page-title-custom"><#nested "header"></h1>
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
                    <div>
                        <#nested "show-username">
                        <@username />
                    </div>
            <#else>
                <div>
                  <#nested "show-username">
                  <@username />
                </div>
            </#if>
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
        <#if displayInfo>
          <div id="kc-info" class="mt-6 text-center text-sm text-muted-foreground">
              <div id="kc-info-wrapper">
                  <#nested "info">
              </div>
          </div>
        </#if>
      </div>
      <div>
        <#nested "socialProviders">
      </div>
    </main>
    <@loginFooter.content/>
    </div>
  </div>
</body>
</html>
</#macro>
