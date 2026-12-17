import { Select } from "antd";
import React from "react";
import TextTr from "./translation/TextTr";

const { Option } = Select;

function SelectorComp({ text, onChange, List, value, defaultValue, options }) {
  return (
    <div className="w-full flex flex-col items-end gap-1">
      <label className="flex text-sm font-medium text-gray-700 text-right px-2">
        <TextTr text={text} />
      </label>
      <Select
        placeholder="...."
        optionFilterProp="children"
        defaultValue={defaultValue}
        value={value}
        className="Gothic w-full inputDesign-2 h-[1.75rem] input"
        onChange={onChange}
        filterOption={(input, option) =>
          option.children.toLowerCase().includes(input.toLowerCase())
        }
      >
        {options}
      </Select>
    </div>
  );
}

export default SelectorComp;
