import React, { useEffect } from "react";

import { Select } from "antd";
import "../../css/style.css";
import "../../css/tailwind.css";

const { Option } = Select;

import Input from "../Input";
import TextTrFixed from "../translation/TextTrFixed";
import { whitetext } from "../../utils/DesignColor";
function SubjectsFilter({ Subjects, setFilter, Filter }) {
  useEffect(() => {
    let data = Subjects.map((e) => {
      return {
        level: e.grade,
        speciality: e.speciality,
      };
    });
    setFilter({ ...Filter, data: data, filtereddata: data });
  }, [Subjects]);

  function FilteredSpec() {
    return ["all"].concat([
      ...new Set(
        Filter.data
          .filter((e) => Filter.level == "all" || e.level == Filter.level)
          .map((e) => e.speciality)
      ),
    ]);
  }

  return (
    <div
      style={{ color: whitetext }}
      className="mb-2 px-2 Gothic btngrd font-[800]  py-1 lg:grid grid-cols-3 gap-4 rounded-[0.5rem]  "
    >
      <div className="">
        <Input
          label="Information"
          value={Filter.text}
          placeholder="..."
          onChange={(value) => {
            setFilter({ ...Filter, text: value });
          }}
        />
      </div>
      <div className="w-full ">
        <h1 className="text-left">
          <TextTrFixed text="Level" />
        </h1>
        <Select
          placeholder="...."
          optionFilterProp="children"
          defaultValue={Filter.level}
          value={Filter.level}
          className="Gothic w-full inputDesign-2 h-[1.75rem]"
          onChange={(value) => {
            let filteredata = Filter.data.filter((e) => e.level == value);
            console.log(filteredata);
            setFilter({
              ...Filter,
              filtereddata: filteredata,
              level: value,
              speciality: "all",
              section: "all",
              group: "all",
            });
          }}
          filterOption={(input, option) =>
            option.children.toLowerCase().includes(input.toLowerCase())
          }
        >
          {[...new Set(Filter.data.map((e) => e.level))].map((lll, index) => (
            <Option key={index} value={lll}>
              {lll}
            </Option>
          ))}
        </Select>
      </div>

      <div className="w-full ">
        <h1 className="text-left">
          <TextTrFixed text="Speciality" />
        </h1>
        <Select
          placeholder="...."
          optionFilterProp="children"
          defaultValue={Filter.speciality}
          value={Filter.speciality}
          className="Gothic w-full inputDesign-2 h-[1.75rem]"
          onChange={(value) => {
            setFilter({
              ...Filter,
              speciality: value,
            });
          }}
          filterOption={(input, option) =>
            option.children.toLowerCase().includes(input.toLowerCase())
          }
        >
          {FilteredSpec().map((lll, index) => (
            <Option key={index} value={lll}>
              {lll}
            </Option>
          ))}
        </Select>
      </div>
    </div>
  );
}

export default SubjectsFilter;
