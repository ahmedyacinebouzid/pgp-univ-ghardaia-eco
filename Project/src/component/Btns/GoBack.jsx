import React from "react";

import TextTrFixed from "../translation/TextTrFixed";
import { whitetext } from "../../utils/DesignColor";

import { FaLongArrowAltLeft } from "react-icons/fa";

function GoBack({ onClick, className }) {
  return (
    <button
      style={{
        color: whitetext,
      }}
      className={className}
      onClick={() => onClick()}
    >
      <FaLongArrowAltLeft />

      {/* <TextTrFixed text="Go back" />{" "} */}
    </button>
  );
}

export default GoBack;
