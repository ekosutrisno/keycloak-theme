<#import "template.ftl" as layout>
<#import "buttons.ftl" as buttons>
<#--
  Page expired: a stale form (Back, a second tab) was sent. One line on what happened, then two
  ways on as the card's usual action row: start the sign-in again, or carry on from the step
  the session is really at.
-->
<@layout.registrationLayout; section>
    <#if section = "header">
        ${msg("pageExpiredTitle")}
    <#elseif section = "form">
        <p class="text-sm text-muted-foreground">${msg("archscapePageExpired")}</p>
        <@buttons.actionGroup>
            <a id="loginRestartLink" href="${url.loginRestartFlowUrl}" class="btn btn-outline">${msg("restartLoginTooltip")}</a>
            <a id="loginContinueLink" href="${url.loginAction}" class="btn btn-primary">${msg("doContinue")}</a>
        </@buttons.actionGroup>
    </#if>
</@layout.registrationLayout>
