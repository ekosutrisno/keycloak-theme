<#import "template.ftl" as layout>
<#import "buttons.ftl" as buttons>
<#import "organization-commons.ftl" as orgs>
<#--
  A message with, at most, one way on. An organization invitation (Keycloak sets org and an
  actionUri) shows the organization being joined and a "Join …" button; any other actionUri
  is the page's main step, so it is the primary button too. Without a messageHeader the
  summary is already the title ("You are logged out"), so it is not repeated under it.
-->
<#assign joining = org?? && actionUri?has_content && !(skipLink??) && !(pageRedirectUri?has_content)>
<#assign showSummary = messageHeader?? || requiredActions??>
<#assign hasAction = !(skipLink??) && (pageRedirectUri?has_content || actionUri?has_content || (client.baseUrl)?has_content)>
<@layout.registrationLayout displayMessage=false; section>
    <#if section = "header">
        <#if messageHeader??>
            ${kcSanitize(msg("${messageHeader}"))?no_esc}
        <#else>
            ${message.summary}
        </#if>
    <#elseif section = "form">
    <div id="kc-info-message" class="flex flex-col gap-4">
        <#if joining>
            <div id="kc-organization" class="kc-link-row kc-link-row-sm">
                <@orgs.identity organization=org/>
            </div>
        </#if>
        <#if showSummary>
        <p class="text-sm text-muted-foreground">${message.summary?trim?remove_ending(":")}<#if requiredActions??><#list requiredActions>: <b class="text-foreground"><#items as reqActionItem>${kcSanitize(msg("requiredAction.${reqActionItem}"))?no_esc}<#sep>, </#items></b></#list></#if></p>
        </#if>
        <#if hasAction>
            <@buttons.actionGroup>
                <#if pageRedirectUri?has_content>
                    <@buttons.buttonLink href=pageRedirectUri label="backToApplication" class=[]/>
                <#elseif joining>
                    <a id="kc-join-organization" href="${actionUri}" class="btn btn-primary">${msg("archscapeJoinOrganization", org.name!org.alias)}</a>
                <#elseif actionUri?has_content>
                    <@buttons.buttonLink href=actionUri label="proceedWithAction" class=[] primary=true/>
                <#elseif (client.baseUrl)?has_content>
                    <@buttons.buttonLink href=client.baseUrl label="backToApplication" class=[]/>
                </#if>
            </@buttons.actionGroup>
        </#if>
    </div>
    </#if>
</@layout.registrationLayout>
