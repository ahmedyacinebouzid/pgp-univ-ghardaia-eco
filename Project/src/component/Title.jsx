import React from "react";
import { motion } from "framer-motion";
import { blacktext } from "../utils/DesignColor";
import "../css/style.css";
import TextTr from "./translation/TextTr";

function Title({ text, color }) {
  return (
    <motion.p
      whileInView={{
        opacity: [0, 1],
        transition: { duration: 0.3, delay: 0.3 },
      }}
      style={{ color: color ? color : blacktext }}
      className="Gothic lg:text-[3rem] text-[2rem] font-[800] text-center mb-5 "
    >
      <TextTr text={text} />
    </motion.p>
  );
}

export default Title;
