import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatDesign,
  UpdatLoading,
} from "../../context/slices/generalinfoSlice";
import { whitetext } from "../../utils/DesignColor";
import TextTrFixed from "../translation/TextTrFixed";
import ChangLang from "./ChangLang";
import ChnageColor from "./ChnageColor";

function Settings({ setupdategif }) {
  const [CurrentStep, setCurrentStep] = useState(1);
  const dispatch = useDispatch();
  const Design = useSelector((state) => state.generalInfo.Design);

  const buttons = [{ text: "Language" }, { text: "Primary Color" }];

  const colors = [
    "#89b1f0",
    "#f7b2ad",
    "#ffe89e",
    "#a8e6cf",
    "#ffcccb",
    "#c9c5ff",
    "#f9d5e5",
    "#ffd3b6",
    "#c2f0fc",
    "#d2f898",
    "#e2c6f3",
    "#f4f1bb",
    "#b5ead7",
    "#f7cac9",
    "#ffb6b9",
  ];

  const changeColor = (color) => {
    if (color === Design.primaryColor) return;
    dispatch(UpdatLoading(true));
    localStorage.setItem("primaryColor", color);
    dispatch(UpdatDesign({ ...Design, primaryColor: color }));
    setTimeout(() => dispatch(UpdatLoading(false)), 1000);
  };

  return (
    <div className="w-full flex flex-col gap-4 h-full overflow-hidden">
      {/* Navigation Buttons */}
      {/* <div className="flex gap-4 px-4 py-2 overflow-x-auto hide-scrollbar">
        {buttons.map((btn, index) => (
          <button
            key={index}
            onClick={() => setCurrentStep(index)}
            style={{
              backgroundColor: Design.primaryColor,
              color: whitetext,
              opacity: CurrentStep === index ? 1 : 0.5,
            }}
            className="px-4 py-2 rounded-md font-bold transition-all"
          >
            <TextTrFixed text={btn.text} />
          </button>
        ))}
      </div> */}

      {/* Content Section */}
      <div
        className="flex-1 overflow-y-auto hide-scrollbar rounded-xl p-4 mx-4"
        style={{ backgroundColor: Design.primaryColor }}
      >
        {CurrentStep === 1 && <ChnageColor />}
      </div>
    </div>
  );
}

export default Settings;
