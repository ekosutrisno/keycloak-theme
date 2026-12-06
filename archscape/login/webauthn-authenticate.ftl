<#import "template.ftl" as layout>
<#--
  Passkey (or security key) sign-in, for flows with a WebAuthn step. When the user is known, the
  passkeys they can use are listed as quiet compact rows (the browser does the choosing, so they
  are not controls): an icon for how it connects, its name, and when it was added and over what.
  Hidden forms and script inputs are Keycloak's own; tests/webauthn.test.js checks them.
-->
<@layout.registrationLayout displayInfo=(realm.registrationAllowed && !registrationDisabled??); section>
    <#if section = "header">
        ${kcSanitize(msg("webauthn-login-title"))?no_esc}
    <#elseif section = "form">
        <form id="webauth" action="${url.loginAction}" method="post">
            <input type="hidden" id="clientDataJSON" name="clientDataJSON"/>
            <input type="hidden" id="authenticatorData" name="authenticatorData"/>
            <input type="hidden" id="signature" name="signature"/>
            <input type="hidden" id="credentialId" name="credentialId"/>
            <input type="hidden" id="userHandle" name="userHandle"/>
            <input type="hidden" id="error" name="error"/>
        </form>

        <#if authenticators??>
            <form id="authn_select">
                <#list authenticators.authenticators as authenticator>
                    <input type="hidden" name="authn_use_chk" value="${authenticator.credentialId}"/>
                </#list>
            </form>

            <#if shouldDisplayAuthenticators?? && shouldDisplayAuthenticators>
                <div class="kc-passkeys">
                    <#if authenticators.authenticators?size gt 1>
                        <p id="kc-webauthn-available" class="kc-passkeys-label">${kcSanitize(msg("webauthn-available-authenticators"))?no_esc}</p>
                    </#if>
                    <ul<#if authenticators.authenticators?size gt 1> aria-labelledby="kc-webauthn-available"</#if>>
                        <#list authenticators.authenticators as authenticator>
                            <li id="kc-webauthn-authenticator-item-${authenticator?index}">
                                <div class="kc-link-row kc-link-row-sm">
                                    <span class="kc-link-icon" aria-hidden="true">
                                        <#switch authenticator.transports.iconClass>
                                            <#case "kcWebAuthnBLE">
                                                <#-- Lucide "bluetooth" -->
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 7 10 10-5 5V2l5 5L7 17"/></svg>
                                                <#break>
                                            <#case "kcWebAuthnNFC">
                                                <#-- Lucide "nfc" -->
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8.32a7.43 7.43 0 0 1 0 7.36"/><path d="M9.46 6.21a11.76 11.76 0 0 1 0 11.58"/><path d="M12.91 4.1a15.91 15.91 0 0 1 .01 15.8"/><path d="M16.37 2a20.16 20.16 0 0 1 0 20"/></svg>
                                                <#break>
                                            <#case "kcWebAuthnUSB">
                                                <#-- Lucide "usb" -->
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="7" r="1"/><circle cx="4" cy="20" r="1"/><path d="M4.7 19.3 19 5"/><path d="m21 3-3 1 2 2Z"/><path d="M9.26 7.68 5 12l2 5"/><path d="m10 14 5 2 3.5-3.5"/><path d="m18 12 1-1 1 1-1 1Z"/></svg>
                                                <#break>
                                            <#default>
                                                <#-- Lucide "key-round" -->
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></svg>
                                        </#switch>
                                    </span>
                                    <span class="kc-link-text">
                                        <span id="kc-webauthn-authenticator-label-${authenticator?index}" class="kc-link-title truncate">${kcSanitize(msg('${authenticator.label}'))?no_esc}</span>
                                        <span class="kc-link-desc truncate">
                                            <span id="kc-webauthn-authenticator-createdlabel-${authenticator?index}">${kcSanitize(msg('webauthn-createdAt-label'))?no_esc}</span>
                                            <span id="kc-webauthn-authenticator-created-${authenticator?index}">${kcSanitize(authenticator.createdAt)?no_esc}</span>
                                            <#if authenticator.transports?? && authenticator.transports.displayNameProperties?has_content>
                                                <span aria-hidden="true">·</span>
                                                <span id="kc-webauthn-authenticator-transport-${authenticator?index}"><#list authenticator.transports.displayNameProperties as nameProperty>${kcSanitize(msg('${nameProperty!}'))?no_esc}<#sep>, </#list></span>
                                            </#if>
                                        </span>
                                    </span>
                                </div>
                            </li>
                        </#list>
                    </ul>
                </div>
            </#if>
        </#if>

        <div id="kc-form-buttons">
            <button type="button" id="authenticateWebAuthnButton" class="btn btn-primary w-full" autofocus>${msg("webauthn-doAuthenticate")}</button>
        </div>

        <script type="module">
            <#outputformat "JavaScript">
            import { authenticateByWebAuthn } from "${url.resourcesPath}/js/webauthnAuthenticate.js";
            const authButton = document.getElementById('authenticateWebAuthnButton');
            authButton.addEventListener("click", function() {
                const input = {
                    isUserIdentified : ${isUserIdentified},
                    challenge : ${challenge?c},
                    userVerification : ${userVerification?c},
                    rpId : ${rpId?c},
                    createTimeout : ${createTimeout?c},
                    errmsg : ${msg("webauthn-unsupported-browser-text")?c}
                };
                authenticateByWebAuthn(input);
            }, { once: true });
            </#outputformat>
        </script>

    <#elseif section = "info">
        <#if realm.registrationAllowed && !registrationDisabled??>
            <div id="kc-registration-container">
                <div id="kc-registration">
                    <span>${msg("noAccount")} <a href="${url.registrationUrl}">${msg("doRegister")}</a></span>
                </div>
            </div>
        </#if>
    </#if>
</@layout.registrationLayout>
