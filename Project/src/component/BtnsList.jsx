import React from "react";
import { useSelector } from "react-redux";

function BtnsList({ btns, setSection, section }) {
  const Design = useSelector((state) => state.generalInfo.Design);

  return (
    <div
      dir="rtl"
      className="w-full flex flex-wrap gap-2 items-center justify-start"
    >
      {btns.map((btn, index) => (
        <button
          key={index}
          style={{
            backgroundColor:
              section === index ? Design.primaryColor : undefined,
            color: section === index ? "#ffffff" : undefined,
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 whitespace-nowrap
            ${
              section === btn.text
                ? "shadow"
                : "bg-gray-100 hover:bg-blue-100 text-gray-800"
            }`}
          onClick={() => setSection(index)}
        >
          <p className="text-sm">{btn.text}</p>
          {btn.icon && <btn.icon className="text-base" />}
        </button>
      ))}
    </div>
  );
}

export default BtnsList;
