import React from "react";
import "../css/style.css";

import { motion } from "framer-motion";
import { lightenColor } from "../utils/DesignColor";
import { useSelector } from "react-redux";

function Laoding() {
  const Design = useSelector((state) => state.generalInfo.Design);

  return (
    <motion.div
      style={{
        backgroundColor: lightenColor(Design.primaryColor, 25),
        opacity: 0.5,
      }}
      className="w-full  relative fullwidth lg:h-screen fullheight updating-card-part-main flex items-center justify-center "
    >
      <motion.div className="w-full h-screen flex items-center justify-center MainPageBox">
        <div className="loader"></div>
      </motion.div>
    </motion.div>
  );
}

export default Laoding;
