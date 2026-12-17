import React, { useEffect, useState } from "react";
import { DesignColor, whitetext } from "../../utils/DesignColor";

import "../../css/style.css";
import "../../css/tailwind.css";
import { Select } from "antd";

const { Option } = Select;

import { motion } from "framer-motion";
import TextTrFixed from "../translation/TextTrFixed";
import Input from "../Input";
function StudentsFilter({ StudentsList, setFilter, Filter }) {
  useEffect(() => {
    let data = StudentsList.map((e) => {
      return {
        section: e.section ? e.section : 1,
        level: e.grade,
        speciality: e.speciality,
        group: e.group ? e.group : 1,
      };
    });
    setFilter({ ...Filter, data: data, filtereddata: data });
  }, [StudentsList]);

  function FilteredSpec() {
    return ["all"].concat([
      ...new Set(
        Filter.data
          .filter((e) => Filter.level == "all" || e.level == Filter.level)
          .map((e) => e.speciality)
      ),
    ]);
  }

  function Filteredsection() {
    return ["all"].concat([
      ...new Set(
        Filter.data
          .filter(
            (e) =>
              (Filter.level == "all" || e.level == Filter.level) &&
              (Filter.speciality == "all" || e.speciality == Filter.speciality)
          )
          .map((e) => e.section)
      ),
    ]);
  }

  function Filteredgroup() {
    return ["all"].concat([
      ...new Set(
        Filter.data
          .filter(
            (e) =>
              (Filter.level == "all" || e.level == Filter.level) &&
              (Filter.speciality == "all" ||
                e.speciality == Filter.speciality) &&
              (Filter.section == "all" || e.section == Filter.section)
          )
          .map((e) => e.group)
      ),
    ]);
  }
  return (
    <div className="mb-2 px-2 Gothic btngrd font-[800]  py-1 lg:grid grid-cols-3 gap-4 rounded-[0.5rem]  ">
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
              section: "all",
              group: "all",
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

      <div className="w-full ">
        <h1 className="text-left">
          <TextTrFixed text="Section" />
        </h1>
        <Select
          placeholder="...."
          optionFilterProp="children"
          defaultValue={Filter.section}
          value={Filter.section}
          className="Gothic w-full inputDesign-2 h-[1.75rem]"
          onChange={(value) => {
            setFilter({
              ...Filter,
              section: value,
              group: "all",
            });
          }}
          filterOption={(input, option) =>
            option.children.toLowerCase().includes(input.toLowerCase())
          }
        >
          {Filteredsection().map((lll, index) => (
            <Option key={index} value={lll}>
              {lll}
            </Option>
          ))}
        </Select>
      </div>
      <div className="w-full ">
        <h1 className="text-left">
          <TextTrFixed text="Group" />
        </h1>
        <Select
          placeholder="...."
          optionFilterProp="children"
          defaultValue={Filter.group}
          value={Filter.group}
          className="Gothic w-full inputDesign-2 h-[1.75rem]"
          onChange={(value) => {
            setFilter({
              ...Filter,
              group: value,
            });
          }}
          filterOption={(input, option) =>
            option.children.toLowerCase().includes(input.toLowerCase())
          }
        >
          {Filteredgroup().map((lll, index) => (
            <Option key={index} value={lll}>
              {lll}
            </Option>
          ))}
        </Select>
      </div>
    </div>
  );
}

export default StudentsFilter;
