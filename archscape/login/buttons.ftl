<#macro actionGroup>
  <div class="kc-actions">
    <#nested>
  </div>
</#macro>

<#macro button label id="" name="" class=[""] danger=false>
  <button class="btn ${danger?then('btn-destructive','btn-primary')}" name="${name}" id="${id}" type="submit">${msg(label)}</button>
</#macro>

<#macro buttonOutline label id="" name="" class=[""]>
  <button class="btn btn-outline" name="${name}" id="${id}" type="submit">${msg(label)}</button>
</#macro>

<#macro buttonLink href label id="" class=[""] primary=false>
  <a id="${id}" href="${href}" class="btn ${primary?then('btn-primary','btn-outline')}">${kcSanitize(msg(label))?no_esc}</a>
</#macro>

<#macro loginButton>
  <@buttons.actionGroup>
    <@buttons.button id="kc-login" name="login" label="doLogIn" class=[] />
  </@buttons.actionGroup>
</#macro>
