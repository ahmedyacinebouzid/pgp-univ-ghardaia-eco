import React, { useEffect, useLayoutEffect, useRef } from "react";
import { I18nextProvider, useTranslation } from "react-i18next";
import "../../css/style.css";
import "../../css/tailwind.css";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import arTranslation from "../../locales/ar/translation.json";
import enTranslation from "../../locales/en/translation.json";
import frTranslation from "../../locales/fr/translation.json";
import { useDispatch, useSelector } from "react-redux";
import { getLanguage } from "../../utils/utils";
import { UpdatOpenPagesLang } from "../../context/slices/generalinfoSlice";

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

function TextTrFixed({ text }) {
  const dispatch = useDispatch();
 

  const OpenPagesLang = useSelector((state) => state.generalInfo.OpenPagesLang);
  useEffect(() => {
    let storedlang = getLanguage();
    if (storedlang) {
      dispatch(UpdatOpenPagesLang(storedlang));
    }
  }, []);
  useEffect(() => {
    if (i18n.language !== OpenPagesLang) {
      i18n.changeLanguage(OpenPagesLang);
    }
  }, [OpenPagesLang]);

  const { t } = useTranslation();
  const h1Ref = useRef(null);

  useLayoutEffect(() => {
    const h1 = h1Ref.current;
    if (h1) {
      h1.textContent = t(text);
    }
  }, [t, text]);

  return (
    <I18nextProvider i18n={i18n}>
      <h1 ref={h1Ref}>{t(text)}</h1>
    </I18nextProvider>
  );
}

export default TextTrFixed;
