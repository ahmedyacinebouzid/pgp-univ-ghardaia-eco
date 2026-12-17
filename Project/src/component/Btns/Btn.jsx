import React from "react";

import TextTrFixed from "../translation/TextTrFixed";
import { whitetext } from "../../utils/DesignColor";

import { FaLongArrowAltLeft } from "react-icons/fa";

function Btn({ onClick, className, text, Icon, choice, stl }) {
  return (
    <button style={stl} className={className} onClick={() => onClick()}>
      {choice == "t" ? <TextTrFixed text={text} /> : <Icon />}

      {/* <TextTrFixed text="Go back" />{" "} */}
    </button>
  );
}

export default Btn;
