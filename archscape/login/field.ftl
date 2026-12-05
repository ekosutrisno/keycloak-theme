<#--  INPUT_LABEL  -->
<#macro group name label error="" required=false class="">
  <div class="type-input-label mb-4${class?has_content?then(' ' + class, '')}">
    <div class="mb-2">
      <label for="${name}">
          <span>
            ${label}
          </span>
          <#if required>
            <span class="text-red-600" aria-hidden="true">&#42;</span>
          </#if>
      </label>
    </div>

    <#nested>

    <div id="input-error-client-${name}"></div>
    <#if error?has_content>
      <div class="text-sm text-red-600" id="input-error-${name}" role="alert" aria-live="polite">
        <span>${error}</span>
      </div>
    </#if>
  </div>
</#macro>

<#macro errorIcon error="">
  <#if error?has_content>
    <span class="text-red-600 flex">*</span>
  </#if>
</#macro>

<#--  INPUT_TEXT  -->
<#macro input name label value="" required=false autocomplete="off" fieldName=name autofocus=false inputmode="">
  <#assign error=kcSanitize(messagesPerField.get(fieldName))?no_esc>
  <@group name=name label=label error=error required=required>
    <div>
        <input id="${name}" name="${name}" value="${value}" type="text" autocomplete="${autocomplete}"<#if inputmode?has_content> inputmode="${inputmode}"</#if> <#if autofocus>autofocus</#if> aria-invalid="<#if error?has_content>true<#else>false</#if>"<#if error?has_content> aria-describedby="input-error-${name}"</#if>/>
    </div>
  </@group>
</#macro>

<#--  INPUT_PASSWORD  -->
<#macro password name label value="" required=false forgotPassword=false fieldName=name autocomplete="off" autofocus=false>
  <#assign error=kcSanitize(messagesPerField.get(fieldName))?no_esc>
  <@group name=name label=label error=error required=required>
    <#-- The show/hide toggle sits inside the field, at its end. -->
    <div class="kc-password">
      <div class="w-full">
          <input id="${name}" name="${name}" value="${value}" type="password" autocomplete="${autocomplete}" <#if autofocus>autofocus</#if> aria-invalid="<#if error?has_content>true<#else>false</#if>"<#if error?has_content> aria-describedby="input-error-${name}"</#if>/>
      </div>
      <div>
        <button class="btn btn-ghost btn-icon kc-password-toggle" type="button" aria-label="${msg('showPassword')}"
                aria-controls="${name}" data-password-toggle
                data-label-show="${msg('showPassword')}" data-label-hide="${msg('hidePassword')}">
            <#-- Lucide "eye" / "eye-off"; js/passwordVisibility.js swaps them. -->
            <svg data-icon="show" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="size-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
            <svg data-icon="hide" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="hidden size-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></svg>
        </button>
      </div>
    </div>
  </@group>
  <#if forgotPassword>
    <div class="-mt-2 mb-4 flex items-center justify-end text-sm kc-forgot">
        <a href="${url.loginResetCredentialsUrl}">${msg("doForgotPassword")}</a>
    </div>
  </#if>
</#macro>

<#--  INPUT_CHECKBOX  -->
<#--  class is the wrapper's spacing; onchange and invalid serve pages that script or validate the box.  -->
<#macro checkbox name label value=false required=false class="mb-4" invalid=false onchange="">
  <div<#if class?has_content> class="${class}"</#if>>
    <label for="${name}" class="kc-check">
      <input
        class="rounded-sm"
        type="checkbox"
        id="${name}"
        name="${name}"
        <#if value>checked</#if>
        <#if invalid>aria-invalid="true"</#if>
        <#if onchange?has_content>onchange="${onchange}"</#if>
      />
      <span>${label}</span>
      <#if required>
        <span class="text-red-600" aria-hidden="true">&#42;</span>
      </#if>
    </label>
  </div>
</#macro>