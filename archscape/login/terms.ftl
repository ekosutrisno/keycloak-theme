<#--
  Terms and Conditions (the TERMS_AND_CONDITIONS required action). The terms sit in a panel
  of their own that scrolls, so a realm's full terms (termsText, which may hold HTML) keep the
  card's height; the application's own terms and privacy pages, when it sets them, follow as
  link rows; then Decline / Accept.
-->
<#import "template.ftl" as layout>
<#import "buttons.ftl" as buttons>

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

        <div id="kc-terms-text" class="kc-terms" tabindex="0" role="region" aria-label="${msg("termsTitle")}">
            ${kcSanitize(msg("termsText", appName))?no_esc}
        </div>

        <#if client.attributes.tosUri?? || client.attributes.policyUri??>
            <nav class="kc-links" aria-label="${msg("termsTitle")}">
                <#if client.attributes.tosUri??>
                    <a class="kc-link-row" href="${client.attributes.tosUri}" target="_blank" rel="noopener noreferrer">
                        <span class="kc-link-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8M16 13H8M16 17H8"/></svg>
                        </span>
                        <span class="kc-link-text">
                            <span class="kc-link-title">${msg("oauthGrantTos")?remove_ending(".")?cap_first}</span>
                        </span>
                        <svg class="kc-link-arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
                    </a>
                </#if>
                <#if client.attributes.policyUri??>
                    <a class="kc-link-row" href="${client.attributes.policyUri}" target="_blank" rel="noopener noreferrer">
                        <span class="kc-link-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>
                        </span>
                        <span class="kc-link-text">
                            <span class="kc-link-title">${msg("oauthGrantPolicy")?remove_ending(".")?cap_first}</span>
                        </span>
                        <svg class="kc-link-arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
                    </a>
                </#if>
            </nav>
        </#if>
    </div>

    <form action="${url.loginAction}" method="POST">
        <@buttons.actionGroup>
            <@buttons.buttonOutline name="cancel" id="kc-decline" label="doDecline"/>
            <@buttons.button name="accept" id="kc-accept" label="doAccept"/>
        </@buttons.actionGroup>
    </form>
    </#if>
</@layout.registrationLayout>
