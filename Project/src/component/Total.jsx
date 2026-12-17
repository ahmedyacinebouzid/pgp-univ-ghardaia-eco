import React from "react";
import { DesignColor, whitetext } from "../utils/DesignColor";
import TextTrFixed from "./translation/TextTrFixed";
import "../css/style.css";

function Total({ Bill }) {
  return (
    <p
      style={{
        backgroundColor: DesignColor,
        color: whitetext,
      }}
      className="w-full   px-2 Gothic font-[800] h-full lg:py-1 py-4 lg:mb-0 mb-4 rounded-[0.5rem] flex  items-center justify-center  gap-2"
    >
      <strong>
        <TextTrFixed text="Total :" />
      </strong>
      <strong> {Bill.value} </strong>
      <strong> DA</strong>
    </p>
  );
}

export default Total;
