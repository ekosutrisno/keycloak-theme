<#import "template.ftl" as layout>
<#import "password-commons.ftl" as passwordCommons>
<#import "alert.ftl" as loginAlert>
<@layout.registrationLayout; section>
<!-- template: login-recovery-authn-code-config.ftl -->
<#if section = "header">
    ${msg("recovery-code-config-header")}
<#elseif section = "form">
    <@loginAlert.alert message={"type": "warning", "summary": msg("recovery-code-config-warning-message")} title=msg("recovery-code-config-warning-title") />

    <#-- The codes in one panel, numbered down two columns (1-6, 7-12), with their tools under them. -->
    <div class="kc-recovery-panel">
        <ol id="kc-recovery-codes-list" class="kc-recovery-codes">
            <#list recoveryAuthnCodesConfigBean.generatedRecoveryAuthnCodesList as code>
                <li>${code[0..3]}-${code[4..7]}-${code[8..]}</li>
            </#list>
        </ol>

        <div class="kc-recovery-tools">
            <button id="printRecoveryCodes" class="btn btn-ghost btn-sm" type="button" onclick="printRecoveryCodes()">
                <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>
                <span>${msg("recovery-codes-print")}</span>
            </button>
            <button id="downloadRecoveryCodes" class="btn btn-ghost btn-sm" type="button" onclick="downloadRecoveryCodes()">
                <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg>
                <span>${msg("recovery-codes-download")}</span>
            </button>
            <button id="copyRecoveryCodes" class="btn btn-ghost btn-sm" type="button" onclick="copyRecoveryCodes()"
                    data-label-copy="${msg("recovery-codes-copy")}" data-label-copied="${msg("recovery-codes-copied")}">
                <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                <span data-copy-label aria-live="polite">${msg("recovery-codes-copy")}</span>
            </button>
        </div>
    </div>

    <!-- confirmation checkbox -->
    <label class="kc-check mt-5" for="kcRecoveryCodesConfirmationCheck">
        <input type="checkbox" id="kcRecoveryCodesConfirmationCheck"
            name="kcRecoveryCodesConfirmationCheck"
            onchange="document.getElementById('saveRecoveryAuthnCodesBtn').disabled = !this.checked;"
        />
        <span>${msg("recovery-codes-confirmation-message")}</span>
    </label>

    <form action="${url.loginAction}" id="kc-recovery-codes-settings-form" method="post">
        <input type="hidden" name="generatedRecoveryAuthnCodes" value="${recoveryAuthnCodesConfigBean.generatedRecoveryAuthnCodesAsString}" />
        <input type="hidden" name="generatedAt" value="${recoveryAuthnCodesConfigBean.generatedAt?c}" />
        <input type="hidden" id="userLabel" name="userLabel" value="${msg("recovery-codes-label-default")}" />
        <@passwordCommons.logoutOtherSessions/>
        
        <div class="kc-actions">
            <#if isAppInitiatedAction??>
                <button type="submit"
                    class="btn btn-outline"
                    id="cancelRecoveryAuthnCodesBtn" name="cancel-aia" value="true">${msg("recovery-codes-action-cancel")}
                </button>
                <input type="submit"
                    class="btn btn-primary"
                    id="saveRecoveryAuthnCodesBtn" value="${msg("recovery-codes-action-complete")}"
                    disabled
                />
            <#else>
                <input type="submit"
                    class="btn btn-primary"
                    id="saveRecoveryAuthnCodesBtn" value="${msg("recovery-codes-action-complete")}"
                    disabled
                />
            </#if>
        </div>
    </form>

    <script>
        /* copy recovery codes, then say so on the button for a moment */
        function copyRecoveryCodes() {
            const text = parseRecoveryCodeList();
            const done = () => {
                const button = document.getElementById("copyRecoveryCodes");
                const label = button.querySelector("[data-copy-label]");
                label.textContent = button.dataset.labelCopied;
                clearTimeout(button.resetTimer);
                button.resetTimer = setTimeout(() => (label.textContent = button.dataset.labelCopy), 2000);
            };
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(text).then(done, () => legacyCopy(text) && done());
            } else if (legacyCopy(text)) {
                done();
            }
        }

        function legacyCopy(text) {
            const tmpTextarea = document.createElement("textarea");
            tmpTextarea.value = text;
            document.body.appendChild(tmpTextarea);
            tmpTextarea.select();
            const copied = document.execCommand("copy");
            document.body.removeChild(tmpTextarea);
            return copied;
        }

        /* download recovery codes  */
        function formatCurrentDateTime() {
            const dt = new Date();
            const options = {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: 'numeric',
                timeZoneName: 'short'
            };

            return dt.toLocaleString('en-US', options);
        }

        function parseRecoveryCodeList() {
            const recoveryCodes = document.getElementById("kc-recovery-codes-list").getElementsByTagName("li");
            let recoveryCodeList = "";

            for (let i = 0; i < recoveryCodes.length; i++) {
                const recoveryCodeLiElement = recoveryCodes[i].innerText;
                <#noparse>
                recoveryCodeList += `${i + 1}. ${recoveryCodeLiElement}\r\n`;
                </#noparse>
            }

            return recoveryCodeList;
        }

        function buildDownloadContent() {
            const recoveryCodeList = parseRecoveryCodeList();
            const dt = new Date();
            const options = {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: 'numeric',
                timeZoneName: 'short'
            };

            return fileBodyContent =
                "${msg("recovery-codes-download-file-header")}\n\n" +
                recoveryCodeList + "\n" +
                "${msg("recovery-codes-download-file-description")}\n\n" +
                "${msg("recovery-codes-download-file-date")} " + formatCurrentDateTime();
        }

        function setUpDownloadLinkAndDownload(filename, text) {
            const el = document.createElement('a');
            el.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
            el.setAttribute('download', filename);
            el.style.display = 'none';
            document.body.appendChild(el);
            el.click();
            document.body.removeChild(el);
        }

        function downloadRecoveryCodes() {
            setUpDownloadLinkAndDownload('kc-download-recovery-codes.txt', buildDownloadContent());
        }

        /* print recovery codes */
        function buildPrintContent() {
            const recoveryCodeListHTML = document.getElementById('kc-recovery-codes-list').outerHTML;
            const styles =
                `@page { size: auto;  margin-top: 0; }
                body { width: 480px; }
                div { font-family: monospace }
                p:first-of-type { margin-top: 48px }`;

            return printFileContent =
                "<html><style>" + styles + "</style><body>" +
                "<title>kc-download-recovery-codes</title>" +
                "<p>${msg("recovery-codes-download-file-header")}</p>" +
                "<div>" + recoveryCodeListHTML + "</div>" +
                "<p>${msg("recovery-codes-download-file-description")}</p>" +
                "<p>${msg("recovery-codes-download-file-date")} " + formatCurrentDateTime() + "</p>" +
                "</body></html>";
        }

        function printRecoveryCodes() {
            const w = window.open();
            w.document.write(buildPrintContent());
            w.print();
            w.close();
        }
    </script>
</#if>
</@layout.registrationLayout>
