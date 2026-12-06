<#import "template.ftl" as layout>
<#import "field.ftl" as field>
<#import "buttons.ftl" as buttons>
<#--
  One-time code sign-in. With more than one authenticator, the user first picks which device
  the code comes from: a radio group of compact rows (as Keycloak's base page does), so the
  preselected device shows from the start, the arrow keys move between devices, and the choice
  is posted as selectedCredentialId without any script.
-->
<@layout.registrationLayout displayMessage=!messagesPerField.existsError('totp'); section>
    <#if section="header">
        ${msg("doLogIn")}
    <#elseif section="form">
        <form id="kc-otp-login-form" action="${url.loginAction}" method="post">
            <#if otpLogin.userOtpCredentials?size gt 1>
                <fieldset class="kc-otp-devices">
                    <legend>${msg("loginTotpDeviceName")}</legend>
                    <#list otpLogin.userOtpCredentials as otpCredential>
                        <label for="kc-otp-credential-${otpCredential?index}" class="kc-link-row kc-link-row-sm kc-otp-device">
                            <input id="kc-otp-credential-${otpCredential?index}" type="radio" name="selectedCredentialId"
                                   value="${otpCredential.id}" <#if otpCredential.id == otpLogin.selectedCredentialId>checked</#if>/>
                            <span class="kc-link-icon" aria-hidden="true">
                                <#-- Lucide "smartphone" -->
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>
                            </span>
                            <span class="kc-link-text">
                                <span class="kc-link-title truncate">${otpCredential.userLabel!msg("loginTotpDeviceName")}</span>
                            </span>
                            <span class="kc-otp-device-check" aria-hidden="true"></span>
                        </label>
                    </#list>
                </fieldset>
            <#else>
                <input id="selectedCredentialId" type="hidden" name="selectedCredentialId" value="${otpLogin.selectedCredentialId!''}">
            </#if>

            <@field.input name="otp" label=msg("loginOtpOneTime") autocomplete="one-time-code" inputmode="numeric" fieldName="totp" autofocus=true />

            <@buttons.loginButton />
        </form>
    </#if>
</@layout.registrationLayout>
