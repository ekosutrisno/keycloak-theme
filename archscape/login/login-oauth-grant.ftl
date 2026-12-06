<#import "template.ftl" as layout>
<#import "buttons.ftl" as buttons>
<#import "terms-commons.ftl" as terms>
<#--
  Consent (OAUTH_GRANT). The card keeps the theme's own mark; the application asking is a
  quiet panel under the title (its logo, or its initial, then its name and address), the
  access it asks for is a checked list, and the application's terms and privacy pages,
  when it sets them, are the card's usual link rows.
-->
<#assign appName = (client.name?has_content)?then(advancedMsg(client.name), client.clientId)>
<#assign appUrl = (client.baseUrl)!((client.rootUrl)!"")>
<@layout.registrationLayout bodyClass="oauth"; section>
    <#if section = "header">
        ${msg("oauthGrantTitle", appName)}
    <#elseif section = "form">
        <div id="kc-oauth" class="flex flex-col gap-4">
            <div id="kc-oauth-client" class="kc-link-row kc-link-row-sm">
                <span class="kc-link-icon kc-link-initial" aria-hidden="true">
                    <#if client.attributes.logoUri??>
                        <img src="${client.attributes.logoUri}" alt="" class="kc-link-logo"/>
                    <#else>
                        ${appName?trim?substring(0, 1)?upper_case}
                    </#if>
                </span>
                <span class="kc-link-text">
                    <span class="kc-link-title">${appName}</span>
                    <#if appUrl?has_content>
                        <span class="kc-link-desc truncate">${appUrl?replace("^https?://", "", "r")?remove_ending("/")}</span>
                    </#if>
                </span>
            </div>

            <#if oauth.clientScopesRequested?? && oauth.clientScopesRequested?has_content>
                <div class="flex flex-col gap-2">
                    <h2 id="kc-oauth-request" class="text-sm text-muted-foreground">${msg("oauthGrantRequest")}</h2>
                    <ul class="kc-scope-list" aria-labelledby="kc-oauth-request">
                        <#list oauth.clientScopesRequested as clientScope>
                            <li>
                                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                                <span>
                                    ${advancedMsg(clientScope.consentScreenText)}<#if clientScope.dynamicScopeParameter??>: <b>${clientScope.dynamicScopeParameter}</b></#if>
                                </span>
                            </li>
                        </#list>
                    </ul>
                </div>
            </#if>

            <@terms.links/>
        </div>

        <form action="${url.oauthAction}" method="POST">
            <input type="hidden" name="code" value="${oauth.code}">
            <@buttons.actionGroup>
                <@buttons.buttonOutline id="kc-cancel" name="cancel" label="doNo"/>
                <@buttons.button id="kc-login" name="accept" label="doYes"/>
            </@buttons.actionGroup>
        </form>
    </#if>
</@layout.registrationLayout>
