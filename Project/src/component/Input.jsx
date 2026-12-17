import DOMPurify from "dompurify";
import React from "react";
import "../css/style.css";
import TextTrFixed from "./translation/TextTrFixed";

function Input({ label, fill, value, type, placeholder, onChange, obl, min }) {
  const handleInputChange = (event) => {
    let value = event.target.value;

    // Remove leading spaces
    value = value.replace(/^\s+/, "");

    // Replace multiple spaces with a single space
    value = value.replace(/\s{2,}/g, " ");

    // Sanitize input
    const sanitized = DOMPurify.sanitize(value);

    onChange(sanitized);
  };

  return (
    <div className="w-full flex flex-col items-end gap-1">
      <label className="flex text-sm font-medium text-gray-700 text-right  px-2 -">
        {obl && <p className="text-red-500">*</p>}
        <p className="flex w-full text-start">
          <TextTrFixed text={label} />
        </p>
      </label>
      <input
        value={fill || value}
        type={type}
        placeholder={placeholder}
        min={min}
        onChange={handleInputChange}
        className="w-full input text-right "
      />
    </div>
  );
}

export default Input;
