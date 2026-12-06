<#--
  An organization's identity, shared by the organization picker and the invitation page: an
  initial tile, then its name over its domains. The bean may come without domains (a picker
  entry), so they are optional.
-->
<#macro identity organization>
    <#assign orgName = organization.name!organization.alias>
    <#assign orgDomains = (organization.domains)![]>
    <span class="kc-link-icon kc-link-initial" aria-hidden="true">${orgName?trim?substring(0, 1)?upper_case}</span>
    <span class="kc-link-text">
        <span class="kc-link-title">${orgName}</span>
        <#if orgDomains?has_content>
            <span class="kc-link-desc truncate"><#list orgDomains as domain>${domain}<#sep>, </#list></span>
        </#if>
    </span>
</#macro>
