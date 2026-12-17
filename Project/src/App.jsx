import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

// Set document direction based on stored language (ar = RTL, others = LTR)
const __storedLang = (typeof localStorage !== "undefined" && localStorage.getItem("systemlanguage")) || "ar";
if (typeof document !== "undefined") {
  document.documentElement.setAttribute("dir", __storedLang === "ar" ? "rtl" : "ltr");
  document.documentElement.setAttribute("lang", __storedLang);
}
import "./App.css";
import Err404 from "./component/Err404";
import "./index.css";
import Login from "./pages/Login";

//------------------
import i18n from "i18next";

import { initReactI18next } from "react-i18next";
import ScanQrSt from "./component/Student/Attendance/ScanQrSt";
import ScanedQr from "./component/Teacher/QrScanningProcess/ScanQr";
import ScanedQr2 from "./component/Teacher/QrScanningProcess/ScanQr2";
import arTranslation from "./locales/ar/translation.json";
import enTranslation from "./locales/en/translation.json";
import frTranslation from "./locales/fr/translation.json";
import StudentMainPage from "./pages/StudentMainPage";
import TeacherMainPage from "./pages/TeacherMainPage";
import ScanQr3 from "./component/Teacher/QrScanningProcess/ScanQr3";
import PushNotificationRegistrar from "./component/PushNotificationRegistrar";
i18n.use(initReactI18next).init({
  lng: "ar", // Default language is French

  fallbackLng: "ar",
  debug: true,
  resources: {
    en: { translation: enTranslation },
    fr: { translation: frTranslation },
    ar: { translation: arTranslation },
  },
});

function App() {
  return (
    <BrowserRouter>
      <PushNotificationRegistrar />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/teacher/:id" element={<TeacherMainPage />} />
        <Route path="/student/:id" element={<StudentMainPage />} />
        <Route path="/startingsession/:string" element={<ScanQr3 />} />
        <Route path="/takingattendance/:id" element={<ScanQrSt />} />
        <Route path="/err" element={<Err404 />} />
        <Route path="*" element={<Err404 />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
