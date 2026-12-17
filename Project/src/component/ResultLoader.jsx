import { motion } from "framer-motion";
import React from "react";
import "../css/style.css";
import TextTrFixed from "./translation/TextTrFixed";

function ResultLoader({ show, text }) {
  return (
    <div
      style={{ display: show ? "" : "none" }}
      className="w-full h-full absolute z-[1000]   "
    >
      <motion.div
        animate={{ scale: 1.1 }}
        style={{ display: true ? "" : "none", borderRadius: "0" }}
        className=" w-full relative BlurEff  h-full flex flex-col items-center justify-center "
      >
        <div class="lds-ripple">
          <div></div>
          <div></div>
        </div>
        <motion.h1 className="absolute z-[10]  text-center text-[2rem] text-white font-[500] ">
          <TextTrFixed text={text} />
        </motion.h1>
      </motion.div>
    </div>
  );
}

export default ResultLoader;
