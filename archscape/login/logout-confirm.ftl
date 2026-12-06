<#import "template.ftl" as layout>
<#import "buttons.ftl" as buttons>
<#--
  Logout confirmation (RP-initiated logout without an id_token_hint). The question, then one
  row of actions: back to the application, when there is one to go back to, and Log out.
-->
<#assign backUrl = (!logoutConfirm.skipLink && (client.baseUrl)?has_content)?then(client.baseUrl, "")>
<@layout.registrationLayout; section>
    <#if section = "header">
        ${msg("logoutConfirmTitle")}
    <#elseif section = "form">
        <div id="kc-logout-confirm">
            <p class="text-sm text-muted-foreground">${msg("logoutConfirmHeader")}</p>
            <form action="${url.logoutConfirmAction}" method="POST">
                <input type="hidden" name="session_code" value="${logoutConfirm.code}">
                <@buttons.actionGroup>
                    <#if backUrl?has_content>
                        <a id="kc-back-to-application" href="${backUrl}" class="btn btn-outline">${msg("backToApplication")?remove_beginning("«")?trim}</a>
                    </#if>
                    <@buttons.button id="kc-logout" name="confirmLogout" label="doLogout"/>
                </@buttons.actionGroup>
            </form>
        </div>
    </#if>
</@layout.registrationLayout>
