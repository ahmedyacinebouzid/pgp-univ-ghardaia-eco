import React from "react";
import build213Logo from "../../Assets/BUILD_213_Brand_Assets/05-app-icon-gradient.png";

export default function BrandMark({ size = 48, className = "" }) {
  return (
    <img
      src={build213Logo}
      alt="BUILD 213"
      width={size}
      height={size}
      className={`object-cover rounded-xl shadow-md ring-2 ring-[#4E944F]/20 ${className}`}
    />
  );
}