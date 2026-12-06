<#import "template.ftl" as layout>
<#import "field.ftl" as field>
<#import "buttons.ftl" as buttons>
<#import "password-commons.ftl" as passwordCommons>
<#--
  Authenticator setup (CONFIGURE_TOTP), as three numbered steps: get an app, add the key (the
  QR code in a panel, or the key itself and its settings when the user cannot scan), then the
  device name and the code it shows. Device Name is required once the user already has one
  authenticator, so the two can be told apart.
-->
<@layout.registrationLayout displayRequiredFields=false displayMessage=!messagesPerField.existsError('totp','userLabel'); section>
    <#if section = "header">
        ${msg("loginTotpTitle")}
    <#elseif section = "form">
        <ol id="kc-totp-settings" class="kc-steps">
            <li>
                <p>${msg("loginTotpStep1")}</p>
                <ul id="kc-totp-supported-apps" class="kc-chips">
                    <#list totp.supportedApplications as app>
                        <li>${msg(app)}</li>
                    </#list>
                </ul>
            </li>

            <#if mode?? && mode = "manual">
                <li>
                    <p>${msg("loginTotpManualStep2")}</p>
                    <div class="kc-totp-panel">
                        <code id="kc-totp-secret-key" class="kc-totp-key">${totp.totpSecretEncoded}</code>
                        <dl class="kc-totp-config">
                            <div id="kc-totp-type"><dt>${msg("loginTotpType")}</dt><dd>${msg("loginTotp." + totp.policy.type)}</dd></div>
                            <div id="kc-totp-algorithm"><dt>${msg("loginTotpAlgorithm")}</dt><dd>${totp.policy.getAlgorithmKey()}</dd></div>
                            <div id="kc-totp-digits"><dt>${msg("loginTotpDigits")}</dt><dd>${totp.policy.digits}</dd></div>
                            <#if totp.policy.type = "totp">
                                <div id="kc-totp-period"><dt>${msg("loginTotpInterval")}</dt><dd>${totp.policy.period}</dd></div>
                            <#elseif totp.policy.type = "hotp">
                                <div id="kc-totp-counter"><dt>${msg("loginTotpCounter")}</dt><dd>${totp.policy.initialCounter}</dd></div>
                            </#if>
                        </dl>
                        <a href="${totp.qrUrl}" id="mode-barcode" class="text-sm">${msg("loginTotpScanBarcode")}</a>
                    </div>
                </li>
            <#else>
                <li>
                    <p>${msg("loginTotpStep2")}</p>
                    <div class="kc-totp-panel">
                        <img id="kc-totp-secret-qr-code" class="kc-totp-qr" src="data:image/png;base64, ${totp.totpSecretQrCode}" alt="${msg("loginTotpStep2")}">
                        <a href="${totp.manualUrl}" id="mode-manual" class="text-sm">${msg("loginTotpUnableToScan")}</a>
                    </div>
                </li>
            </#if>

            <li>
                <p>${msg("loginTotpStep3")}</p>
                <form action="${url.loginAction}" id="kc-totp-settings-form" method="post" novalidate="novalidate" class="mt-3">
                    <@field.input name="userLabel" label=msg("loginTotpDeviceName") required=(totp.otpCredentials?size gte 1) />
                    <@field.input name="totp" label=msg("authenticatorCode") required=true autocomplete="one-time-code" inputmode="numeric" />
                    <input type="hidden" id="totpSecret" name="totpSecret" value="${totp.totpSecret}" />
                    <#if mode??><input type="hidden" id="mode" name="mode" value="${mode}"/></#if>
                    <@passwordCommons.logoutOtherSessions/>
                </form>
            </li>
        </ol>

        <@buttons.actionGroup>
            <#if isAppInitiatedAction??>
                <button type="submit" form="kc-totp-settings-form" class="btn btn-outline" id="cancelTOTPBtn" name="cancel-aia" value="true">${msg("doCancel")}</button>
            </#if>
            <button type="submit" form="kc-totp-settings-form" class="btn btn-primary" id="saveTOTPBtn">${msg("doSubmit")}</button>
        </@buttons.actionGroup>
    </#if>
</@layout.registrationLayout>
