import React from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatDesign,
  UpdatLoading,
} from "../../context/slices/generalinfoSlice";
import TextTrFixed from "../translation/TextTrFixed";

function ChnageColor() {
  const dispatch = useDispatch();
  const Design = useSelector((state) => state.generalInfo.Design);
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
    <div dir="rtl" className="space-y-4">
      <h2 className="text-lg font-bold text-white"><TextTrFixed text="تغيير اللون الأساسي" /></h2>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {colors.map((color, idx) => (
          <button
            key={idx}
            onClick={() => changeColor(color)}
            className={`rounded-full h-12 transition-all border-2`}
            style={{
              backgroundColor: color,
              border: "2px solid white",
              opacity: color !== Design.primaryColor ? 0.6 : 1,
              borderColor:
                color === Design.primaryColor ? "#333" : "transparent",
            }}
            aria-label={`اختر اللون ${color}`}
          ></button>
        ))}
      </div>
    </div>
  );
}

export default ChnageColor;
