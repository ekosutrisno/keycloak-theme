<#--
  "Sign in with your wallet" (OpenID for Verifiable Presentations). Keycloak ships this template
  only in keycloak.v2, which Archscape does not inherit, so it is drawn here in Archscape's style.
-->
<#import "template.ftl" as layout>
<@layout.registrationLayout displayInfo=false; section>
<!-- template: login-oid4vp.ftl -->
    <#if section = "header">
        ${msg("oid4vpLoginTitle")}
    <#elseif section = "form">
        <#if (crossDeviceQrCode!'')?has_content>
            <div id="oid4vp-qr-block" class="flex flex-col items-center gap-2 text-center"
                 data-oid4vp-wallet-url="${crossDeviceWalletUrl!''}">
                <img id="oid4vp-qr-code" class="size-48 rounded-lg border border-border bg-white p-2"
                     src="data:image/png;base64, ${crossDeviceQrCode}" alt="${msg("oid4vpQrCodeAlt")}">
                <p class="text-sm font-medium">${msg("oid4vpScanQrCodeTitle")}</p>
                <p class="text-sm text-muted-foreground">${msg("oid4vpScanQrCode")}</p>
            </div>
            <div id="oid4vp-qr-expired" class="text-center text-sm" role="status" aria-live="polite" hidden>
                ${msg("oid4vpQrExpired")} <a id="oid4vp-restart-login" href="${url.loginRestartFlowUrl}">${msg("doClickHere")}</a>.
            </div>
            <script type="module">
                <#outputformat "JavaScript">
                import { startCrossDeviceStatusPolling } from ${(url.resourcesPath + "/js/authChecker.js")?c};

                startCrossDeviceStatusPolling(
                    ${crossDeviceStatusUrl?c},
                    () => {
                        document.getElementById("oid4vp-qr-block")?.setAttribute("hidden", "");
                        document.getElementById("oid4vp-qr-expired")?.removeAttribute("hidden");
                    }
                );
                </#outputformat>
            </script>
        </#if>
        <#if (sameDeviceWalletUrl!'')?has_content>
            <#if (crossDeviceQrCode!'')?has_content>
                <p class="kc-divider">${msg("orLabel")}</p>
            </#if>
            <a id="oid4vp-open-wallet" href="${sameDeviceWalletUrl}" class="btn btn-primary w-full">
                ${msg("oid4vpOpenWalletApp")}
            </a>
        </#if>
    </#if>
</@layout.registrationLayout>
