<#--
  Alerts, after Archscape's Alert / ErrorCallout: a card with a hairline border and a small
  outline (Lucide) icon in the status colour; errors are a soft red callout. The class stays
  `alert-${message.type}` (safelisted in tailwind.css). `title` adds a bold first line.
-->
<#macro alert message title="">
    <#assign type = message.type!"info">
    <div class="alert-${message.type}" role="${(type == 'error' || type == 'warning')?then('alert', 'status')}" data-alert="${type}">
        <svg class="kc-alert-icon" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <#switch type>
                <#case "success"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/><#break>
                <#case "warning"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/><#break>
                <#case "error"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/><#break>
                <#default><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
            </#switch>
        </svg>
        <div class="kc-alert-body">
            <#if title?has_content>
                <p class="kc-alert-title">${title}</p>
            </#if>
            <p class="kc-alert-text">${kcSanitize(message.summary)?no_esc}</p>
        </div>
    </div>
</#macro>
