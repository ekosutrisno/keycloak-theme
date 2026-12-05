import { createInstance, type LanguageDetectorModule } from "i18next";
import FetchBackend from "i18next-fetch-backend";
import { initReactI18next } from "react-i18next";
import type { AccountEnvironment } from "./environment";
import { joinPath } from "./utils/joinPath";

type KeyValue = { key: string; value: string };

/**
 * Messages come from Keycloak (`/resources/{realm}/account/{lng}`): the realm's
 * localization overrides, then Archscape's account messages, then Keycloak's own.
 */
export function createI18n(environment: AccountEnvironment) {
  const detector: LanguageDetectorModule = {
    type: "languageDetector",
    detect: () => environment.locale,
  };

  const i18n = createInstance({
    fallbackLng: "en",
    nsSeparator: false,
    interpolation: { escapeValue: false },
    backend: {
      loadPath: joinPath(
        environment.serverBaseUrl,
        `resources/${environment.realm}/account/{{lng}}`,
      ),
      parse(data: string) {
        const messages = JSON.parse(data) as KeyValue[];
        return Object.fromEntries(messages.map(({ key, value }) => [key, value]));
      },
    },
  });

  i18n.use(FetchBackend).use(detector).use(initReactI18next);

  // Saving a new locale on the personal info page switches the console's language.
  window.addEventListener("languageChanged", (event) => {
    const { language } = (event as CustomEvent<{ language: string }>).detail;
    void i18n.changeLanguage(language);
  });

  // Keep <html lang> and dir in step with the loaded language.
  i18n.on("languageChanged", (language) => {
    document.documentElement.lang = language;
    document.documentElement.dir = i18n.dir(language);
  });

  return i18n;
}
