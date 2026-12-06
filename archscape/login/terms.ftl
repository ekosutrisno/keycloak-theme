<#--
  Terms and Conditions (the TERMS_AND_CONDITIONS required action). The terms sit in a panel
  of their own that scrolls, so a realm's full terms (termsText, which may hold HTML) keep the
  card's height; the application's own terms and privacy pages, when it sets them, follow as
  link rows; then Decline / Accept.
-->
<#import "template.ftl" as layout>
<#import "buttons.ftl" as buttons>
<#import "terms-commons.ftl" as terms>

<@layout.registrationLayout displayMessage=false; section>
<!-- template: terms.ftl -->

    <#if section = "header">
        ${msg("termsTitle")}
    <#elseif section = "form">
    <#assign appName = (client.name?has_content)?then(advancedMsg(client.name), client.clientId)>
    <div class="flex flex-col gap-4">
        <div class="flex items-center gap-2">
            <span class="kc-badge"><span class="kc-badge-node"></span>${appName}</span>
        </div>

        <@terms.panel name=appName/>
        <@terms.links/>
    </div>

    <form action="${url.loginAction}" method="POST">
        <@buttons.actionGroup>
            <@buttons.buttonOutline name="cancel" id="kc-decline" label="doDecline"/>
            <@buttons.button name="accept" id="kc-accept" label="doAccept"/>
        </@buttons.actionGroup>
    </form>
    </#if>
</@layout.registrationLayout>
