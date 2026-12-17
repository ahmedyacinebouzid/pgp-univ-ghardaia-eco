import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import HttpBackend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";

i18n
  .use(LanguageDetector)
  .use(HttpBackend)
  .use(initReactI18next)
  .init({
    // Explicitly set the default language
    lng: "fr", // Default language is French
    fallbackLng: "fr", // Fallback language if the chosen language is not available

    debug: true,
    interpolation: {
      escapeValue: false,
    },
    backend: {
      loadPath: "/local/{{lng}}/translation.json",
    },
    supportedLngs: ["ar", "fr", "en"],
    detection: {
      order: ["path", "navigator"],
      lookupFromPathIndex: 0,
    },
  });

export default i18n;
