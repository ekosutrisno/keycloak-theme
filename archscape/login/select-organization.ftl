<#import "template.ftl" as layout>
<#import "organization-commons.ftl" as org>
<@layout.registrationLayout; section>
    <#if section = "header">
        ${msg("organization.select")?trim?remove_ending(":")?trim}
    <#elseif section = "form">
        <#--
          Each organization is a submit button carrying its alias as the kc.org value: the
          browser sends the clicked button's value, so the alias never goes into script (an
          inline onclick string, which HTML escaping does not protect), and it works with the
          keyboard. The rows are the card's link rows: an initial tile, the name over its
          domains, and a chevron.
        -->
        <form action="${url.loginAction}" method="post">
            <ul id="kc-user-organizations" class="kc-links kc-links-sm" aria-labelledby="kc-page-title-custom">
                <#list user.organizations as organization>
                    <li>
                        <button id="organization-${organization.alias}" type="submit" name="kc.org"
                                value="${organization.alias}" class="kc-link-row kc-link-row-sm">
                            <@org.identity organization=organization/>
                            <svg class="kc-link-arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                        </button>
                    </li>
                </#list>
            </ul>
        </form>
    </#if>

</@layout.registrationLayout>
