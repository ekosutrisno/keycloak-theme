<#import "template.ftl" as layout>
<#import "buttons.ftl" as buttons>
<#import "alert.ftl" as loginAlert>
<@layout.registrationLayout displayMessage=false; section>
    <#if section="header">
        ${kcSanitize(msg("errorTitle"))?no_esc}
        <#elseif section="form">
            <div id="kc-error-message">
                <@loginAlert.alert message={"type": "error", "summary": message.summary} />
                <#if skipLink??>
                    <#else>
                        <#if client?? && client.baseUrl?has_content>
                            <div class="kc-actions">
                                <@buttons.buttonLink href=client.baseUrl id="backToApplication" label="backToApplication" class=[] />
                            </div>
                        </#if>
                </#if>
            </div>
    </#if>
</@layout.registrationLayout>