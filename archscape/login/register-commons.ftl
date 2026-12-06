<#import "field.ftl" as field>
<#import "terms-commons.ftl" as terms>
<#macro termsAcceptance>
    <#--
      The registration form's terms step (the registration flow's "Terms and conditions"):
      the same panel and links as the Terms and Conditions page, then the agreement checkbox.
    -->
    <#if termsAcceptanceRequired??>
        <#assign termsError = messagesPerField.existsError('termsAccepted')>
        <div class="kc-field-group" role="group" aria-labelledby="kc-registration-terms-title">
            <p id="kc-registration-terms-title" class="kc-field-group-title">${msg("termsTitle")}</p>
            <div class="mt-2 flex flex-col gap-3">
                <@terms.panel name=realm.displayName!realm.name compact=true/>
                <@terms.links/>
                <@field.checkbox name="termsAccepted" label=msg("acceptTerms") required=true class=""
                    invalid=termsError/>
                <#if termsError>
                    <span id="input-error-terms-accepted" class="text-sm text-red-600" aria-live="polite">
                        ${kcSanitize(messagesPerField.get('termsAccepted'))?no_esc}
                    </span>
                </#if>
            </div>
        </div>
    </#if>
</#macro>
