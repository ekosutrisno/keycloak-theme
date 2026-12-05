<#import "template.ftl" as layout>
<@layout.registrationLayout; section>
    <#if section = "form">
        <#--
          Each organization is a submit button carrying its alias as the kc.org value: the
          browser sends the clicked button's value, so the alias never goes into script (an
          inline onclick string, which HTML escaping does not protect), and it works with the
          keyboard.
        -->
        <form action="${url.loginAction}" method="post">
            <div id="kc-user-organizations" class="flex flex-col gap-3">
                <h2 class="text-sm font-medium">${msg("organization.select")}</h2>
                <ul class="flex flex-wrap items-center gap-2">
                    <#list user.organizations as organization>
                        <li>
                            <button id="organization-${organization.alias}" type="submit" name="kc.org"
                                    value="${organization.alias}" class="btn btn-outline">
                                <span>${organization.name!organization.alias}</span>
                            </button>
                        </li>
                    </#list>
                </ul>
            </div>
        </form>
    </#if>

</@layout.registrationLayout>
