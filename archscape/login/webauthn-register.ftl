<#import "template.ftl" as layout>
<#import "password-commons.ftl" as passwordCommons>
<#import "buttons.ftl" as buttons>

<@layout.registrationLayout; section>
    <#if section = "title">
        title
    <#elseif section = "header">
        ${kcSanitize(msg("webauthn-registration-title"))?no_esc}
    <#elseif section = "form">
        <#-- What the browser is about to create: a key for this account, on this site (named by the realm,
             since the WebAuthn policy's relying party name defaults to "keycloak"). -->
        <div id="kc-webauthn-account" class="kc-link-row kc-link-row-sm">
            <span class="kc-link-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></svg>
            </span>
            <span class="kc-link-text">
                <span class="kc-link-title truncate">${username}</span>
                <span class="kc-link-desc truncate">${(realm.displayName)!realm.name}</span>
            </span>
        </div>

        <form id="register" action="${url.loginAction}" method="post">
            <div>
                <input type="hidden" id="clientDataJSON" name="clientDataJSON"/>
                <input type="hidden" id="attestationObject" name="attestationObject"/>
                <input type="hidden" id="publicKeyCredentialId" name="publicKeyCredentialId"/>
                <input type="hidden" id="authenticatorLabel" name="authenticatorLabel"/>
                <input type="hidden" id="transports" name="transports"/>
                <input type="hidden" id="authenticatorAttachment" name="authenticatorAttachment"/>
                <input type="hidden" id="error" name="error"/>
                <@passwordCommons.logoutOtherSessions/>
            </div>
        </form>

        <#-- Same fields and inputs as Keycloak's base template: webauthnRegister.js fills every
             hidden field above and reads every input below (tests/webauthn.test.js checks this). -->
        <script type="module">
            <#outputformat "JavaScript">
            import { registerByWebAuthn } from "${url.resourcesPath}/js/webauthnRegister.js";
            const registerButton = document.getElementById('registerWebAuthn');
            registerButton.addEventListener("click", function() {
                const input = {
                    challenge : ${challenge?c},
                    userid : ${userid?c},
                    username : ${username?c},
                    signatureAlgorithms : [<#list signatureAlgorithms as sigAlg>${sigAlg?c},</#list>],
                    rpEntityName : ${rpEntityName?c},
                    rpId : ${rpId?c},
                    attestationConveyancePreference : ${attestationConveyancePreference?c},
                    authenticatorAttachment : ${authenticatorAttachment?c},
                    requireResidentKey : ${requireResidentKey?c},
                    <#-- Keycloak 26.6 and older send only requireResidentKey. -->
                    residentKey : ${(residentKey!"not specified")?c},
                    userVerificationRequirement : ${userVerificationRequirement?c},
                    createTimeout : ${createTimeout?c},
                    excludeCredentialIds : ${excludeCredentialIds?c},
                    initLabel : ${msg("webauthn-registration-init-label")?c},
                    initLabelPrompt : ${msg("webauthn-registration-init-label-prompt")?c},
                    errmsg : ${msg("webauthn-unsupported-browser-text")?c}
                };
                registerByWebAuthn(input);
            }, { once: true });
            </#outputformat>
        </script>

        <@buttons.actionGroup>
            <#if !isSetRetry?has_content && isAppInitiatedAction?has_content>
                <form action="${url.loginAction}" id="kc-webauthn-settings-form" method="post">
                    <@buttons.buttonOutline id="cancelWebAuthnAIA" name="cancel-aia" label="doCancel"/>
                </form>
            </#if>
            <@buttons.button id="registerWebAuthn" label="doRegisterSecurityKey" />
        </@buttons.actionGroup>
    </#if>
</@layout.registrationLayout>
