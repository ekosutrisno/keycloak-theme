<#--
  Page footer: copyright, then optional links set in theme.properties, e.g.
    footerLinks=archscapePrivacy|https://example.com/privacy,archscapeTerms|https://example.com/terms
  Each label is a message key (or plain text) and its URL, separated by "|".
-->
<#macro content>
<footer class="kc-footer">
    <div class="kc-footer-inner">
        <p class="kc-footer-copy">&copy; ${.now?string("yyyy")} ${realm.displayName!realm.name}</p>
        <#if properties.footerLinks?has_content>
            <nav aria-label="${msg("archscapeFooterNavigation")}">
                <ul class="kc-footer-links">
                    <#list properties.footerLinks?split(",") as link>
                        <#assign parts = link?split("|")>
                        <#if parts?size == 2 && parts[1]?trim?has_content>
                            <li><a href="${parts[1]?trim}" rel="noopener">${msg(parts[0]?trim)}</a></li>
                        </#if>
                    </#list>
                </ul>
            </nav>
        </#if>
    </div>
</footer>
</#macro>
