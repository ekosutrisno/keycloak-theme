<#--
  Archscape welcome page (the server root, http://host/). Drawn like the login pages: a top bar,
  the card inside dashed guide lines, and a footer. Beside the card sits a blueprint of a
  hexagon with a keyhole, Archscape's drafting style applied to Keycloak's hexagon.

  States: the server's first start (create the temporary admin, or say it needs local access),
  the admin just created (success), and the usual welcome with links.
-->
<#assign year = .now?string("yyyy")>
<!doctype html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="utf-8">
    <meta name="robots" content="noindex, nofollow">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light dark">
    <title>Welcome to Archscape</title>
    <link rel="icon" href="${resourcesPath}/public/favicon.svg">
    <#-- Before first paint: the light/dark choice shared with the login pages, else the OS. -->
    <script>
      (function () {
        var stored = null;
        try { stored = localStorage.getItem("theme"); } catch (e) {}
        var dark = stored === "dark" || stored === "light" ? stored === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.classList.toggle("dark", dark);
        document.documentElement.style.colorScheme = dark ? "dark" : "light";
      })();
    </script>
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
  <body class="kc-body">
    <a href="#kc-card" class="kc-skip-link">Skip to content</a>
    <div class="kc-shell">
      <header class="kc-topbar">
        <div class="kc-brand">
          <img src="${resourcesPath}/img/mark.svg" alt="" class="kc-mark size-5 shrink-0">
          <span class="truncate">Archscape</span>
        </div>
        <button type="button" id="kc-theme-toggle" class="btn btn-ghost btn-icon kc-icon-button"
                aria-pressed="false" aria-label="Dark mode" title="Dark mode">
          <svg class="size-4 dark:hidden" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
          <svg class="size-4 hidden dark:block" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
        </button>
      </header>

      <div class="kc-stage">
        <div class="kc-welcome">
          <div class="kc-frame">
            <span class="kc-frame-node kc-frame-node-ts" aria-hidden="true"></span>
            <span class="kc-frame-node kc-frame-node-te" aria-hidden="true"></span>
            <span class="kc-frame-node kc-frame-node-bs" aria-hidden="true"></span>
            <span class="kc-frame-node kc-frame-node-be" aria-hidden="true"></span>

            <div class="kc-card-shell">
              <main id="kc-card" class="kc-card" tabindex="-1">
                <#if adminConsoleEnabled && (bootstrap || successMessage?has_content)>
                  <#-- First start: the temporary administrator. -->
                  <div class="kc-heading">
                    <img src="${resourcesPath}/img/mark.svg" alt="" class="kc-mark kc-logo">
                    <div class="flex flex-col gap-2">
                      <span class="kc-eyebrow">First start</span>
                      <h1 class="kc-title">
                        <#if successMessage?has_content>Administrator created
                        <#elseif localUser>Create a temporary administrator
                        <#else>Local access required</#if>
                      </h1>
                    </div>
                  </div>

                  <#if successMessage?has_content>
                    <div class="alert-success" role="status">
                      <svg class="kc-alert-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                      <div class="kc-alert-body"><p class="kc-alert-text">${successMessage}</p></div>
                    </div>
                    <div class="kc-actions">
                      <a class="btn btn-primary" href="${adminUrl}">Open Administration Console</a>
                    </div>
                  </#if>

                  <#if bootstrap>
                    <#if localUser>
                      <p class="mb-5 text-sm text-muted-foreground">
                        Sign in with it to set up ${productName}. Then, to harden security, create a
                        permanent administrator and delete this temporary one.
                      </p>
                      <form method="post" novalidate>
                        <#if errorMessage?has_content>
                          <div class="alert-error mb-4" role="alert">
                            <svg class="kc-alert-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
                            <div class="kc-alert-body"><p class="kc-alert-text">${errorMessage}</p></div>
                          </div>
                        </#if>
                        <div class="type-input-label mb-4">
                          <div class="mb-2"><label for="username">Username <span class="text-red-600" aria-hidden="true">*</span></label></div>
                          <input id="username" type="text" name="username" autocomplete="username" required autofocus>
                        </div>
                        <div class="type-input-label mb-4">
                          <div class="mb-2"><label for="password">Password <span class="text-red-600" aria-hidden="true">*</span></label></div>
                          <input id="password" type="password" name="password" autocomplete="new-password" required>
                        </div>
                        <div class="type-input-label">
                          <div class="mb-2"><label for="password-confirmation">Confirm password <span class="text-red-600" aria-hidden="true">*</span></label></div>
                          <input id="password-confirmation" type="password" name="passwordConfirmation" autocomplete="new-password" required>
                        </div>
                        <input name="stateChecker" type="hidden" value="${stateChecker}">
                        <div class="kc-actions">
                          <button class="btn btn-primary" type="submit">Create administrator</button>
                        </div>
                      </form>
                    <#else>
                      <p class="text-sm text-muted-foreground">
                        For safety, the first administrator can only be created from the server itself.
                        Open <a href="${localAdminUrl}">${localAdminUrl}</a> there, or start the server with
                        <code class="kc-code">KC_BOOTSTRAP_ADMIN_USERNAME</code> and
                        <code class="kc-code">KC_BOOTSTRAP_ADMIN_PASSWORD</code> set.
                      </p>
                    </#if>
                  </#if>
                <#else>
                  <#-- The usual welcome. -->
                  <div class="kc-heading">
                    <img src="${resourcesPath}/img/mark.svg" alt="" class="kc-mark kc-logo">
                    <div class="flex flex-col gap-2">
                      <h1 class="kc-title">Welcome to Archscape</h1>
                      <p class="text-sm text-muted-foreground">
                        Single sign-on for every system: one account and one password.
                      </p>
                    </div>
                  </div>

                  <nav aria-label="Get started" class="kc-links">
                    <#if adminConsoleEnabled>
                      <a class="kc-link-row" href="${adminUrl}">
                        <span class="kc-link-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.67 4.14a2.34 2.34 0 0 1 4.66 0 2.34 2.34 0 0 0 3.32 1.92 2.34 2.34 0 0 1 2.33 4.03 2.34 2.34 0 0 0 0 3.82 2.34 2.34 0 0 1-2.33 4.03 2.34 2.34 0 0 0-3.32 1.92 2.34 2.34 0 0 1-4.66 0 2.34 2.34 0 0 0-3.32-1.92 2.34 2.34 0 0 1-2.33-4.03 2.34 2.34 0 0 0 0-3.82 2.34 2.34 0 0 1 2.33-4.03 2.34 2.34 0 0 0 3.32-1.92"/><circle cx="12" cy="12" r="3"/></svg>
                        </span>
                        <span class="kc-link-text">
                          <span class="kc-link-title">Administration Console</span>
                          <span class="kc-link-desc">Realms, users, clients and sign-in flows.</span>
                        </span>
                        <svg class="kc-link-arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                      </a>
                    </#if>
                    <a class="kc-link-row" href="https://www.keycloak.org/documentation" target="_blank" rel="noopener noreferrer">
                      <span class="kc-link-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>
                      </span>
                      <span class="kc-link-text">
                        <span class="kc-link-title">Documentation</span>
                        <span class="kc-link-desc">Guides and reference, on keycloak.org.</span>
                      </span>
                      <svg class="kc-link-arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
                    </a>
                  </nav>
                </#if>

                <div class="kc-powered">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"><path d="M7.5 4.2h9L21 12l-4.5 7.8h-9L3 12z"/><circle cx="12" cy="10.6" r="2"/><path d="m11.1 12.4-.9 3.6h3.6l-.9-3.6"/></svg>
                  <span>Powered by ${productName}</span>
                </div>
              </main>
            </div>
          </div>

          <#--
            The blueprint: a hexagon in construction lines, with a keyhole drawn in at its centre,
            measured like an architect's sheet. Decorative only.
          -->
          <svg class="kc-blueprint" aria-hidden="true" viewBox="0 0 600 600" fill="none">
            <g class="bp-guide" stroke="currentColor" stroke-dasharray="3 6">
              <path d="M50 300h500M175 83.5l250 433M425 83.5l-250 433"/>
              <circle cx="300" cy="300" r="150"/>
              <path d="M550 300 425 516.5H175L50 300l125-216.5h250z"/>
            </g>
            <g class="bp-line" stroke="currentColor" stroke-width="1.25">
              <path class="bp-draw" pathLength="1" d="M490 300 395 464.5H205L110 300l95-164.5h190z"/>
              <circle cx="300" cy="262" r="58" stroke-dasharray="2 5"/>
            </g>
            <#-- Dimensions: the top edge's length, and the 60° between two axes. -->
            <g class="bp-dim" stroke="currentColor">
              <path d="M175 70V40M425 70V40M175 48h250"/>
              <path d="m181 44-6 4 6 4M419 44l6 4-6 4"/>
              <path d="M370 300a70 70 0 0 0-35-60.6"/>
            </g>
            <text x="300" y="38" text-anchor="middle">250</text>
            <text x="384" y="266">60°</text>
            <#-- The keyhole, in the brand colour, with a callout. -->
            <g class="bp-accent" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
              <path class="bp-draw bp-draw-late" pathLength="1" d="M284 300.8a42 42 0 1 1 32 0L330 372h-60z"/>
            </g>
            <g class="bp-dim" stroke="currentColor">
              <path d="M330 232 452 172h86"/>
            </g>
            <text x="456" y="164">KEYHOLE Ø84</text>
            <text x="56" y="560">SHEET A-01 · ACCESS</text>
            <#-- Nodes where the outer construction lines meet. -->
            <g class="bp-node" stroke="currentColor">
              <circle cx="550" cy="300" r="4"/><circle cx="425" cy="516.5" r="4"/><circle cx="175" cy="516.5" r="4"/>
              <circle cx="50" cy="300" r="4"/><circle cx="175" cy="83.5" r="4"/><circle cx="425" cy="83.5" r="4"/>
              <circle cx="300" cy="300" r="3"/>
            </g>
          </svg>
        </div>
      </div>

      <footer class="kc-footer">
        <div class="kc-footer-inner">
          <p class="kc-footer-copy">&copy; ${year} Archscape</p>
        </div>
      </footer>
    </div>
    <script>
      (function () {
        var toggle = document.getElementById("kc-theme-toggle");
        var root = document.documentElement;
        function sync() { toggle.setAttribute("aria-pressed", String(root.classList.contains("dark"))); }
        sync();
        toggle.addEventListener("click", function () {
          var dark = !root.classList.contains("dark");
          root.classList.toggle("dark", dark);
          root.style.colorScheme = dark ? "dark" : "light";
          try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
          sync();
        });
      })();
    </script>
  </body>
</html>
