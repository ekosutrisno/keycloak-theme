<#import "template.ftl" as layout>
<#import "buttons.ftl" as buttons>
<#--
  Device login (OAuth 2.0 device authorization grant): the code shown on the TV or CLI is
  typed into one large field, set like the code on the device, then Submit. A wrong or
  expired code comes back as the card's alert.
-->
<@layout.registrationLayout; section>
    <#if section = "header">
        ${msg("oauth2DeviceVerificationTitle")}
    <#elseif section = "form">
        <form id="kc-user-verify-device-user-code-form" action="${url.oauth2DeviceVerificationAction}" method="post" class="flex flex-col gap-3">
            <label for="device-user-code" class="text-sm text-muted-foreground">${msg("verifyOAuth2DeviceUserCode")}</label>
            <input id="device-user-code" name="device_user_code" type="text" class="kc-code-input"
                   placeholder="XXXX-XXXX" autocomplete="one-time-code" autocapitalize="characters"
                   spellcheck="false" autofocus dir="ltr" required/>
            <@buttons.actionGroup>
                <@buttons.button id="kc-device-submit" label="doSubmit"/>
            </@buttons.actionGroup>
        </form>
    </#if>
</@layout.registrationLayout>
