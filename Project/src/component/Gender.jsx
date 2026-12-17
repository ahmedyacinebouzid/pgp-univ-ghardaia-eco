import React from "react";
import "../css/style.css";
import { motion } from "framer-motion";
function Gender({ setgen_man, gen, text, className, cond }) {
  return (
    <motion.button
      className={className}
      style={{ opacity: gen == cond ? 1 : 0.5 }}
      onClick={() => setgen_man("M")}
    >
      {text}
    </motion.button>
  );
}

export default Gender;
