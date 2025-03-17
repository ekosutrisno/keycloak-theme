<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="robots" content="noindex, nofollow">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to ${productName}</title>
    <link rel="shortcut icon" href="${resourcesCommonPath}/img/favicon.ico">
    <#if properties.stylesCommon?has_content>
      <#list properties.stylesCommon?split(' ') as style>
        <link rel="stylesheet" href="${resourcesCommonPath}/${style}">
      </#list>
    </#if>
    <#if properties.styles?has_content>
      <#list properties.styles?split(' ') as style>
        <link rel="stylesheet" href="${resourcesPath}/${style}">
      </#list>
    </#if>
  </head>
  <body class="w-full bg-[url(../background_white.png)] bg-cover">
    <#if adminConsoleEnabled && (bootstrap || successMessage?has_content)>
      <main class="h-full min-h-screen max-h-screen flex p-4 flex-col items-center justify-center">
        <div class="max-w-md flex-1 flex flex-col items-center justify-center">
          <!-- Header -->
          <header class="">
            <#if localUser>
              <h1 class="text-2xl font-semibold">Create a temporary administrative user</h1>
              <#if !successMessage?has_content>
                <p class="mt-3">To get started with ${productName}, you first create a temporary administrative user.  Later, to harden security, create a new permanent administrative user and delete the temporary user that was created during this setup.</p>
              </#if>
            <#else>
              <h1 class="text-2xl font-semibold">Local access required</h1>
              <p class="mt-3">You will need local access to create the temporary administrative user.</p>
            </#if>
          </header>

          <div class="mt-2 w-full max-w-md">
            <#if successMessage?has_content>
              <div class="">
                <h4>
                  <span>Success alert:</span> ${successMessage}
                </h4>
                <a class="mt-3 px-8 py-2.5 transition rounded-lg border-2 hover:bg-brand-50 border-brand-400 text-center text-brand-600 w-max" href="${adminUrl}">Open Administration Console</a>
              </div>
            </#if>

            <#if bootstrap>
              <#if localUser>
                <form class="w-full flex flex-col gap-2" method="post" novalidate>
                  <#if errorMessage?has_content>
                    <h4 class="my-2 text-sm text-red-600">
                      <span>Danger alert:</span> ${errorMessage}
                    </h4>
                  </#if>
                  <!-- Uername -->
                  <div class="input-group">
                    <div class="w-full">
                      <labelfor="username">
                        <span>Username</span>&nbsp;<span class="text-red-600" aria-hidden="true">&#42;</span>
                      </label>
                      <input class="px-4 py-2.5 bg-white text-gray-800 rounded-lg border border-gray-300 focus:outline-none focus:border-brand-300 focus:border-dashed focus:ring-1 focus:ring-offset-2 focus:ring-brand-500 w-full" id="username" type="text" name="username" autocomplete="username" required>
                    </div>
                  </div>

                  <!-- Password -->
                  <div class="pf-v5-c-form__group">
                    <div class="pf-v5-c-form__group-label">
                      <label class="pf-v5-c-form__label" for="password">
                        <span class="pf-v5-c-form__label-text">Password</span>&nbsp;<span class="pf-v5-c-form__label-required" aria-hidden="true">&#42;</span>
                      </label>
                    </div>
                    <div class="pf-v5-c-form__group-control">
                      <span class="pf-v5-c-form-control pf-m-required">
                        <input class="px-4 py-2.5 bg-white text-gray-800 rounded-lg border border-gray-300 focus:outline-none focus:border-brand-300 focus:border-dashed focus:ring-1 focus:ring-offset-2 focus:ring-brand-500 w-full" id="password" type="password" name="password" autocomplete="new-password" required>
                      </span>
                    </div>
                  </div>
                  
                  <!-- Password Confirm -->
                  <div class="pf-v5-c-form__group">
                    <div class="pf-v5-c-form__group-label">
                      <label class="pf-v5-c-form__label" for="password-confirmation">
                        <span class="pf-v5-c-form__label-text">Password confirmation</span>&nbsp;<span class="pf-v5-c-form__label-required" aria-hidden="true">&#42;</span>
                      </label>
                    </div>
                    <div class="pf-v5-c-form__group-control">
                      <span class="pf-v5-c-form-control pf-m-required">
                        <input class="px-4 py-2.5 bg-white text-gray-800 rounded-lg border border-gray-300 focus:outline-none focus:border-brand-300 focus:border-dashed focus:ring-1 focus:ring-offset-2 focus:ring-brand-500 w-full" id="password-confirmation" type="password" name="passwordConfirmation" autocomplete="new-password" required>
                      </span>
                    </div>
                  </div>

                  <input name="stateChecker" type="hidden" value="${stateChecker}">
                  <div class="mt-3">
                    <button class="px-8 py-2.5 transition bg-brand-600 hover:bg-brand-500 text-white w-max float-right rounded-lg" type="submit">Create user</button>
                  </div>
                </form>
              <#else>
                <p>To create the temporary administrative user open <a href="${localAdminUrl}">${localAdminUrl}</a>, or set the environment variables <code>KC_BOOTSTRAP_ADMIN_USERNAME</code> and <code>KC_BOOTSTRAP_ADMIN_PASSWORD</code> when starting the server.</p>
              </#if>
            </#if>
          </div>
        </div>
      </main>
    <#else>
      <main class="h-full min-h-screen max-h-screen flex p-4 flex-col items-center justify-center">
        <div class="max-w-xl flex-1 flex flex-col items-center justify-center">
          <div class="">
            <div>
              <img src="${resourcesPath}/public/logo_black.svg" alt="${productName} Logo" class="h-20">
            </div>
            <p class="text-2xl">Welcome to <span class="font-semibold">EraID</span></p>
            <p class="text-lg mt-5 text-gray-600">Single Sign-On to access multiple systems with one ID & password</p>
            <div class="mt-4 grid grid-cols-2 gap-4">
                <a href="${adminUrl}" class="p-4 rounded-lg bg-gray-50 hover:border-[#1A92C2] transition-all cursor-pointer group hover:bg-white border shadow-xl shadow-gray-300/25">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-[#1A92C2]" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="M9.965 2.809a1.51 1.51 0 0 0-1.401-.203a10 10 0 0 0-2.982 1.725a1.51 1.51 0 0 0-.524 1.313c.075.753-.058 1.48-.42 2.106c-.361.627-.925 1.106-1.615 1.417c-.458.203-.786.62-.875 1.113a10 10 0 0 0 0 3.44c.093.537.46.926.875 1.114c.69.31 1.254.79 1.616 1.416c.361.627.494 1.353.419 2.106c-.045.452.107.964.524 1.313a10 10 0 0 0 2.982 1.725c.471.169.996.093 1.4-.203c.615-.442 1.312-.691 2.036-.691s1.42.249 2.035.691c.37.266.89.39 1.401.203a10 10 0 0 0 2.982-1.725c.417-.349.57-.86.524-1.313c-.075-.753.057-1.48.42-2.106c.361-.627.925-1.105 1.615-1.416c.414-.188.782-.577.875-1.114a10.1 10.1 0 0 0 0-3.44a1.51 1.51 0 0 0-.875-1.113c-.69-.311-1.254-.79-1.616-1.417c-.362-.626-.494-1.353-.419-2.106a1.51 1.51 0 0 0-.524-1.313a10 10 0 0 0-2.982-1.725a1.51 1.51 0 0 0-1.4.203C13.42 3.25 12.723 3.5 12 3.5s-1.42-.249-2.035-.691" class="duoicon-secondary-layer" opacity=".3"/><path fill="currentColor" fill-rule="evenodd" d="M9 12c0-2.309 2.5-3.753 4.5-2.598A3 3 0 0 1 15 12c0 2.309-2.5 3.753-4.5 2.598A3 3 0 0 1 9 12" class="duoicon-primary-layer"/></svg>
                  <p>Administrator</p>
                </>
                <a href="${baseUrl}realms/erajaya/account/" class="p-4 rounded-lg bg-gray-50 hover:border-[#1A92C2] transition-all cursor-pointer group hover:bg-white border shadow-xl shadow-gray-300/25">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-[#1A92C2]" viewBox="0 0 24 24"><path fill="currentColor" d="M12 13c2.396 0 4.575.694 6.178 1.671c.8.49 1.484 1.065 1.978 1.69c.486.616.844 1.352.844 2.139c0 .845-.411 1.511-1.003 1.986c-.56.45-1.299.748-2.084.956c-1.578.417-3.684.558-5.913.558s-4.335-.14-5.913-.558c-.785-.208-1.524-.506-2.084-.956C3.41 20.01 3 19.345 3 18.5c0-.787.358-1.523.844-2.139c.494-.625 1.177-1.2 1.978-1.69C7.425 13.694 9.605 13 12 13" class="duoicon-primary-layer"/><path fill="currentColor" d="M12 2c3.849 0 6.255 4.167 4.33 7.5A5 5 0 0 1 12 12c-3.849 0-6.255-4.167-4.33-7.5A5 5 0 0 1 12 2" class="duoicon-secondary-layer" opacity=".3"/></svg>
                  <p>User Login</p>
                </a>
                <a href="https://www.keycloak.org/documentation" target="_blank" class="p-4 rounded-lg bg-gray-50 hover:border-[#1A92C2] transition-all cursor-pointer group hover:bg-white border shadow-xl shadow-gray-300/25">
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-[#1A92C2]" viewBox="0 0 24 24"><!-- Icon from Solar by 480 Design - https://creativecommons.org/licenses/by/4.0/ --><path fill="currentColor" fill-rule="evenodd" d="M10 22h4c3.771 0 5.657 0 6.828-1.172S22 17.771 22 14v-.437c0-.873 0-1.529-.043-2.063h-4.052c-1.097 0-2.067 0-2.848-.105c-.847-.114-1.694-.375-2.385-1.066c-.692-.692-.953-1.539-1.067-2.386c-.105-.781-.105-1.75-.105-2.848l.01-2.834q0-.124.02-.244C11.121 2 10.636 2 10.03 2C6.239 2 4.343 2 3.172 3.172C2 4.343 2 6.229 2 10v4c0 3.771 0 5.657 1.172 6.828S6.229 22 10 22" clip-rule="evenodd" opacity=".5"/><path fill="currentColor" d="M10.702 14.264a.75.75 0 1 0-1.404-.527l-1.5 4a.75.75 0 1 0 1.404.527zm-3.172.266a.75.75 0 1 0-1.06-1.06l-1 1a.75.75 0 0 0 0 1.06l1 1a.75.75 0 0 0 1.06-1.06L7.06 15zm4.5.94a.75.75 0 1 0-1.06 1.06l.47.47l-.47.47a.75.75 0 1 0 1.06 1.06l1-1a.75.75 0 0 0 0-1.06zm-.52-13.21l-.01 2.835c0 1.097 0 2.066.105 2.848c.114.847.375 1.694 1.067 2.385c.69.691 1.538.953 2.385 1.067c.781.105 1.751.105 2.848.105h4.052q.02.232.028.5H22c0-.268 0-.402-.01-.56a5.3 5.3 0 0 0-.958-2.641c-.094-.128-.158-.204-.285-.357C19.954 7.494 18.91 6.312 18 5.5c-.81-.724-1.921-1.515-2.89-2.161c-.832-.556-1.248-.834-1.819-1.04a6 6 0 0 0-.506-.154c-.384-.095-.758-.128-1.285-.14z"/></svg>
                  <p>Documentation</p>
                </a>
            </div>
          </div>
        </div>
        <footer class="flex-shrink-0">
          <div class="text-gray-500 text-sm">
              <p class="text-center">Copyright © <span id="footer-year"></span> IT Architecture Team Erajaya</p>
          </div>
          <script>
              document.getElementById("footer-year").textContent = new Date().getFullYear();
          </script>
        </footer>
      </main>
    </#if>
  </body>
</html>