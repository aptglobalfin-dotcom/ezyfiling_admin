import { Button, Collapse, Select, Space, Tag } from "antd";
import React from "react";

import { DownOutlined, UpOutlined } from "@ant-design/icons";
import { formatString } from "../utils/commons";
const { Option } = Select;

const PartnerFilter = ({
  allOptions,
  filters,
  toggleSelection,
  handleDropdownChange,
  resetFilters,
  handleApplyFilter,
  isFilterSelected,
}) => {
  return (
    <div className="h-full flex flex-col w-full">
      {" "}
      {/* Service Line Section with Collapse */}
      <Collapse
        defaultActiveKey={["1"]}
        expandIconPosition="end"
        expandIcon={({ isActive }) =>
          isActive ? (
            <DownOutlined className="text-blue-600" />
          ) : (
            <UpOutlined className="text-blue-600" />
          )
        }
        bordered={false}
        className="bg-white"
      >
        <Collapse.Panel
          header={
            <div className="text-[14px] font-semibold text-gray-800">
              Service Line
            </div>
          }
          key="1"
        >
          <Space wrap>
            {allOptions.serviceLine?.map((item) => (
              <Tag
                key={item}
                color={
                  filters.serviceLine.includes(item) ? "#F6F6FF" : "default"
                }
                closeIcon={
                  filters.serviceLine.includes(item) ? (
                    <span style={{ color: "#2B2829" }}>✖</span>
                  ) : undefined
                }
                style={{
                  border: filters.serviceLine.includes(item)
                    ? "1px solid #C6C6F7"
                    : "1px solid #F2F2F2",
                  borderRadius: "20px",
                  backgroundColor: filters.serviceLine.includes(item)
                    ? "#F6F6FF"
                    : "transparent",
                  color: filters.serviceLine.includes(item)
                    ? "#6C6CF7"
                    : "#898384",

                  padding: "6px 12px",
                  cursor: "pointer"
                }}
                closable={filters.serviceLine.includes(item) && item !== "All"}
                onClick={() => toggleSelection("serviceLine", item)}
                onClose={(e) => {
                  e.preventDefault();
                  toggleSelection("serviceLine", item);
                }}
              >
                {formatString(item)}
              </Tag>
            ))}
          </Space>
        </Collapse.Panel>
      </Collapse>
      
       {/* Reporting Manager Section with Select */}
            <Collapse
              defaultActiveKey={["2"]}
              expandIconPosition="end"
              expandIcon={({ isActive }) =>
                isActive ? (
                  <DownOutlined className="text-blue-600" />
                ) : (
                  <UpOutlined className="text-blue-600" />
                )
              }
              bordered={false}
              className="bg-white"
            >
              <Collapse.Panel
                header={
                  <div className="text-[14px] font-semibold text-gray-800">
                    Years
                  </div>
                }
                key="2"
              >
                <div className="text-[12px] mb-2 text-[#898384]">
                  Year
                </div>
                <Space style={{ width: "400px" }}>
                  <Select
                    placeholder="Years..."
                    onChange={(value) =>
                      handleDropdownChange("year", value)
                    }
                    style={{width: "200px"}}
                    value={filters.year}
                    allowClear
                  >
                    {allOptions.years?.map((item) => (
                      <Option key={item} value={item}>
                        {item}
                      </Option>
                    ))}
                  </Select>
                </Space>
              </Collapse.Panel>
            </Collapse>

      {/* Sort By Section with Collapse */}
      <Collapse
        defaultActiveKey={["3"]}
        expandIconPosition="end"
        expandIcon={({ isActive }) =>
          isActive ? (
            <DownOutlined className="text-blue-600" />
          ) : (
            <UpOutlined className="text-blue-600" />
          )
        }
        bordered={false}
        className="bg-white"
      >
        <Collapse.Panel
          header={
            <div className="text-[14px] font-semibold text-gray-800">
              Sort By
            </div>
          }
          key="3"
        >
          <Space wrap>
            {allOptions.sortBy?.map((item) => (
              <Tag
                key={item}
                color={filters.sortBy.includes(item) ? "#F6F6FF" : "default"}
                closeIcon={
                  filters.sortBy.includes(item) ? (
                    <span style={{ color: "#2B2829" }}>✖</span>
                  ) : undefined
                }
                style={{
                  border: filters.sortBy.includes(item)
                    ? "1px solid #C6C6F7"
                    : "1px solid #F2F2F2",
                  borderRadius: "20px",
                  backgroundColor: filters.sortBy.includes(item)
                    ? "#F6F6FF"
                    : "transparent",
                  color: filters.sortBy.includes(item) ? "#6C6CF7" : "#898384",

                  padding: "6px 12px",
                  cursor: "pointer"
                }}
                closable={filters.sortBy.includes(item)}
                onClick={() => toggleSelection("sortBy", item)}
                onClose={(e) => {
                  e.preventDefault();
                  toggleSelection("sortBy", item);
                }}
              >
                {item}
              </Tag>
            ))}
          </Space>
        </Collapse.Panel>
      </Collapse>
      {/* Buttons */}
      <div className="border-t border-gray-200 py-3 flex items-end space-x-2 mt-auto">
        <button
          className="text-[#3d3df7] w-full py-3 text-sm font-medium  px-3 rounded-lg border border-[#3d3df7] justify-center items-center gap-2 inline-flex"
          onClick={resetFilters}
        >
          Reset
        </button>

        {isFilterSelected ? (
          <button
            className=" text-[#f6f6ff]  bg-[#3d3df7] w-full py-3 text-sm font-medium  px-3 rounded-lg border justify-center items-center gap-2 inline-flex"
            onClick={handleApplyFilter}
          >
            Apply Filter
          </button>
        ) : (
          <button className="text-white bg-[#b5b3b3]  w-full py-3 text-sm font-medium  px-3 rounded-lg border justify-center items-center gap-2 inline-flex">
            Apply Filter
          </button>
        )}
      </div>
    </div>
  );
};

export default PartnerFilter;
