<#--
  The terms, shared by the Terms and Conditions page (terms.ftl) and the registration form
  (register-commons.ftl): the realm's terms (termsText, which may hold HTML) in a panel that
  scrolls, and the application's own terms and privacy pages as link rows when it sets them.
-->
<#macro panel name compact=false>
    <div id="kc-terms-text" class="kc-terms${compact?then(' kc-terms-compact', '')}" tabindex="0" role="region" aria-label="${msg("termsTitle")}">
        ${kcSanitize(msg("termsText", name))?no_esc}
    </div>
</#macro>

<#macro links>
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
</#macro>
