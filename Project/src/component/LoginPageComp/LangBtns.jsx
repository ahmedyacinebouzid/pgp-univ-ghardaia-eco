import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MdArrowForwardIos, MdArrowBackIos } from "react-icons/md";
import { motion } from "framer-motion";
import { UpdatOpenPagesLang } from "../../context/slices/generalinfoSlice";
import { DesignColor } from "../../utils/DesignColor";

const LANGS = ["ar", "en", "fr"];
const LANG_LABELS = {
  ar: "Arabic",
  en: "English",
  fr: "French",
};

function LangBtns() {
  const dispatch = useDispatch();
  const OpenPagesLang = useSelector((state) => state.generalInfo.OpenPagesLang);

  const [ShowBtns2, setShowBtns2] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth > 600);
  const whitetext = "#ffffff";

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth > 600);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLangChange = (lang) => {
    if (lang !== OpenPagesLang) dispatch(UpdatOpenPagesLang(lang));
  };

  return (
    <motion.div className="w-full h-[7.5%] fixed pt-2 z-[10000] flex items-start justify-between px-8">
      {isDesktop ? (
        <div className="w-[20%] h-full grid grid-cols-3 gap-5 font-bold overflow-hidden rounded-md">
          {LANGS.map((ln) => (
            <button
              key={ln}
              onClick={() => handleLangChange(ln)}
              style={{ backgroundColor: DesignColor, color: DesignColor }}
              className="rounded-md p-2 Gothic btngrdwhite"
            >
              {LANG_LABELS[ln]}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex items-start justify-end h-full mt-4">
          <div
            className="btngrd h-full text-sm flex items-center justify-end pl-2 gap-2 rounded-md"
            style={{ color: DesignColor, background: "white", width: "auto" }}
          >
            {ShowBtns2 ? (
              <>
                <button onClick={() => setShowBtns2(false)}>
                  <MdArrowForwardIos />
                </button>
                <motion.div className="overflow-x-auto flex items-center gap-2 hide-scrollbar">
                  {LANGS.filter((ln) => ln !== OpenPagesLang).map((ln) => (
                    <button
                      key={ln}
                      onClick={() => handleLangChange(ln)}
                      style={{
                        backgroundColor: DesignColor,
                        color: whitetext,
                      }}
                      className="rounded-md p-2 Gothic btngrd"
                    >
                      {LANG_LABELS[ln]}
                    </button>
                  ))}
                </motion.div>
              </>
            ) : (
              <button onClick={() => setShowBtns2(true)}>
                <MdArrowBackIos />
              </button>
            )}
            <div
              style={{ backgroundColor: DesignColor, color: whitetext }}
              className="w-11 flex flex-col items-center justify-center p-1 h-full font-bold rounded-md"
            >
              <strong>{OpenPagesLang}</strong>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default LangBtns;
