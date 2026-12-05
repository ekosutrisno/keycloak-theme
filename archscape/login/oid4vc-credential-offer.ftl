<#--
  The "Issue to wallet" page (the verifiable_credential_offer required action). Keycloak ships
  this template only in keycloak.v2, which Archscape does not inherit, so without it the page
  failed with an internal server error.
-->
<#import "template.ftl" as layout>
<#import "buttons.ftl" as buttons>
<@layout.registrationLayout displayRequiredFields=false displayMessage=!messagesPerField.existsError('credentialOffer'); section>
<!-- template: oid4vc-credential-offer.ftl -->
    <#if section = "header">
        ${msg("credentialOfferTitle", credentialDisplayName)}
    <#elseif section = "form">
        <ol id="kc-cred-offer-settings" class="flex list-decimal flex-col gap-4 ps-5 text-sm">
            <li>
                <p>${msg("credentialOfferStep1", credentialDisplayName)}</p>
                <div class="mt-3 flex flex-col items-center gap-2">
                    <img id="kc-credential-offer-qr-code" class="size-48 rounded-lg border border-border bg-white p-2"
                         src="data:image/png;base64, ${credentialOffer.qrCode}" alt="${msg("credentialOfferStep1", credentialDisplayName)}">
                    <span id="kc-credential-offer-uri"><a href="${credentialOffer.uri}" id="credential-offer-uri-link">${msg("credentialOfferUri")}</a></span>
                </div>
            </li>
            <li>
                <p>${msg("credentialOfferStep2", credentialDisplayName)}</p>
            </li>
        </ol>

        <form action="${url.loginAction}" id="kc-cred-offer-settings-form" method="post" novalidate="novalidate">
            <@buttons.actionGroup>
                <#if !skipCancelButton??>
                    <@buttons.buttonOutline id="cancel-vc-offer" name="cancel-aia" label="doCancel"/>
                </#if>
                <@buttons.button id="continue-vc-offer" label="doContinue"/>
            </@buttons.actionGroup>
        </form>
    </#if>
</@layout.registrationLayout>
