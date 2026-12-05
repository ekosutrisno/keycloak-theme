<#import "field.ftl" as field>
<#macro logoutOtherSessions>
    <div id="kc-form-options" class="mt-3">
        <@field.checkbox name="logout-sessions" label=msg("logoutOtherSessions") value=true class=""/>
    </div>
</#macro>
