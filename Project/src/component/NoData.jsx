import React from "react";
import { BsInboxesFill } from "react-icons/bs";
import "../css/style.css";
import "../css/tailwind.css";
import { DesignColor } from "../utils/DesignColor";
import TextTr from "./translation/TextTr";

function NoData({ list = [], text }) {
  const shouldShow = list.length === 0;

  return (
    <div
      style={{ display: shouldShow ? "flex" : "hidden" }}
      className="w-full h-full flex items-center justify-center p-4 bg-gray-50"
    >
      <div className="w-full max-w-md text-center p-6 flex flex-col items-center justify-center rounded-2xl shadow-md bg-white border border-gray-200">
        <BsInboxesFill className="text-5xl text-gray-400 mb-4" />
        <h1 className="text-gray-500 text-lg font-medium">
          <TextTr text={text || "لا توجد معلومات"} />
        </h1>
      </div>
    </div>
  );
}

export default NoData;
