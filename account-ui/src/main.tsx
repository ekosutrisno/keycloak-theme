import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { readEnvironment } from "./environment";
import { createI18n } from "./i18n";
import { KeycloakProvider } from "./root/KeycloakContext";
import { Root } from "./root/Root";
import { initTheme } from "./root/theme";

const environment = readEnvironment();
initTheme(environment.darkMode);

const i18n = createI18n(environment);
await i18n.init();

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <KeycloakProvider environment={environment}>
        <Root />
      </KeycloakProvider>
    </I18nextProvider>
  </StrictMode>,
);
