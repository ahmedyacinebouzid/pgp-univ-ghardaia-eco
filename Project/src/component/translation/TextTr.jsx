import React, { useEffect, useLayoutEffect, useRef } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";
import "../../css/style.css";
import "../../css/tailwind.css";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import arTranslation from "../../locales/ar/translation.json";
import enTranslation from "../../locales/en/translation.json";
import frTranslation from "../../locales/fr/translation.json";
import { useSelector } from "react-redux";

// Initialize i18n outside of the component to prevent re-initialization
i18n.use(initReactI18next).init({
  resources: {
    en: { translation: enTranslation },
    fr: { translation: frTranslation },
    ar: { translation: arTranslation },
  },
  lng: "fr", // Default language is French
  fallbackLng: "en",
  debug: true,
});

function TextTr({ text }) {
  const OpenPagesLang = useSelector((state) => state.generalInfo.OpenPagesLang);

  useEffect(() => {
    if (i18n.language !== OpenPagesLang) {
      i18n.changeLanguage(OpenPagesLang);
    }
  }, [OpenPagesLang]);

  const { t } = useTranslation();
  const spanRef = useRef(null);

  useLayoutEffect(() => {
    const el = spanRef.current;
    if (el) {
      el.textContent = t(text);
    }
  }, [t, text]);

  return (
    <I18nextProvider i18n={i18n}>
      <span ref={spanRef} className="inline">{t(text)}</span>
    </I18nextProvider>
  );
}

export default TextTr;
