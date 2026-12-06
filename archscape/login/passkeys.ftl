<#--
  Passkey sign-in on the username and password pages, shown when the realm's passwordless policy
  enables passkeys. Same hidden forms and script inputs as Keycloak's base macro (webauthnAuthenticate.js
  fills the first form; tests/webauthn.test.js checks this), drawn as an outline button under the
  Sign In button. Passkeys are also offered in the username field's autofill (see its
  autocomplete) when the policy's mediation is conditional.
-->
<#macro conditionalUIData>
    <#if enableWebAuthnConditionalUI?has_content>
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
        </#if>
        <script type="module">
            <#outputformat "JavaScript">
            import { authenticateByWebAuthn } from "${url.resourcesPath}/js/webauthnAuthenticate.js";
            import { initAuthenticate } from "${url.resourcesPath}/js/passkeysConditionalAuth.js";

            const args = {
                isUserIdentified : ${isUserIdentified},
                challenge : ${challenge?c},
                userVerification : ${userVerification?c},
                rpId : ${rpId?c},
                createTimeout : ${createTimeout?c},
                <#-- Keycloak 26.6 and older send neither; their scripts don't read them. -->
                mediation : ${(mediation!'conditional')?c},
                authenticatorAttachment : ${(authenticatorAttachment!"not specified")?c},
            };

            document.addEventListener("DOMContentLoaded", () => initAuthenticate({errmsg : ${msg("passkey-unsupported-browser-text")?c}, ...args}));
            document.getElementById("authenticateWebAuthnButton").addEventListener("click", () => {
                authenticateByWebAuthn({errmsg : ${msg("webauthn-unsupported-browser-text")?c}, ...args});
            }, { once: true });
            </#outputformat>
        </script>
        <button type="button" id="authenticateWebAuthnButton" class="btn btn-outline w-full mt-3">
            <#-- Lucide "key-round" -->
            <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/></svg>
            ${msg("webauthn-doAuthenticate")}
        </button>
    </#if>
</#macro>
