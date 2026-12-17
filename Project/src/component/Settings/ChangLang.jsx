import React from "react";
import { useDispatch } from "react-redux";
import {
  UpdatLoading,
  UpdatOpenPagesLang,
} from "../../context/slices/generalinfoSlice";
import { DesignColor } from "../../utils/DesignColor";
import { setLanguage } from "../../utils/utils";
import TextTrFixed from "../translation/TextTrFixed";

function ChangLang() {
  const dispatch = useDispatch();

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-white"><TextTrFixed text="اختر اللغة" /></h3>
      <div className="grid grid-cols-3 gap-3">
        {[
          { ln: "ar", label: "العربية" },
          { ln: "en", label: "English" },
          { ln: "fr", label: "Français" },
        ].map((lang) => (
          <button
            key={lang.ln}
            onClick={() => {
              dispatch(UpdatLoading(true));
              setLanguage(lang.ln);
              dispatch(UpdatOpenPagesLang(lang.ln));
              setTimeout(() => dispatch(UpdatLoading(false)), 1200);
            }}
            className="p-2 rounded-lg font-bold bg-white shadow text-center"
            style={{ color: DesignColor }}
          >
            {lang.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default ChangLang;
