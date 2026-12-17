import React from "react";
import { DesignColor, whitetext } from "../../utils/DesignColor";

import "../../css/style.css";
import "../../css/tailwind.css";

import { motion } from "framer-motion";
function SubjectsHolder({ spec, showdet }) {
  return (
    <div
      style={{ color: whitetext }}
      className="p-2 rounded-[0.5rem] btngrd   flex flex-col items-center "
    >
      <div className="   text-[1.25rem] font-[800]  ">
        <p>{spec.nameAR}</p>
      </div>

      {showdet != false && (
        <div className="  flex items-start gap-2 text-[1rem] font-[800] opacity-75 ">
          <p>({spec.speciality})</p>
          <p>{spec.grade}</p>
        </div>
      )}
    </div>
  );
}

export default SubjectsHolder;
