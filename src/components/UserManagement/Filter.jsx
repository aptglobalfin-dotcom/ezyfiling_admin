import React from "react";
import { Button, Collapse, Select, Space, Tag } from "antd";
import { DownOutlined, UpOutlined } from "@ant-design/icons";
import { formatString } from "../../utils/formatString";

const { Option } = Select;

const Filter = ({
  allOptions,
  filters,
  toggleSelection,
  handleDropdownChange,
  resetFilters,
  handleApplyFilter,
  isFilterSelected,
}) => {
  return (
    <>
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
        className="bg-white mt-4"
      >
        <Collapse.Panel
          header={
            <div className="text-[14px] font-semibold text-gray-800">
              User Type
            </div>
          }
          key="1"
        >
          <Space wrap>
            {allOptions?.userType?.map((item) => (
              <Tag
                key={item}
                className="cursor-pointer"
                color={filters.userType.includes(item) ? "#F6F6FF" : "default"}
                closeIcon={
                  filters.userType.includes(item) ? (
                    <span style={{ color: "#2B2829" }}>✖</span>
                  ) : undefined
                }
                style={{
                  border: filters.userType.includes(item)
                    ? "1px solid #C6C6F7"
                    : "1px solid #F2F2F2",
                  borderRadius: "20px",
                  backgroundColor: filters.userType.includes(item)
                    ? "#F6F6FF"
                    : "transparent",
                  color: filters.userType.includes(item)
                    ? "#6C6CF7"
                    : "#898384",
                  padding: "6px 12px",
                }}
                closable={filters.userType.includes(item)}
                onClick={() => toggleSelection("userType", item)}
                onClose={(e) => {
                  e.preventDefault();
                  toggleSelection("userType", item);
                }}
              >
                {item}
              </Tag>
            ))}
          </Space>
        </Collapse.Panel>
      </Collapse>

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
              Designation
            </div>
          }
          key="1"
        >
          <Space wrap>
            {allOptions.designation?.map((item) => (
              <Tag
                className="cursor-pointer"
                key={item}
                color={
                  filters.designation.includes(item) ? "#F6F6FF" : "default"
                }
                closeIcon={
                  filters.designation.includes(item) ? (
                    <span style={{ color: "#2B2829" }}>✖</span>
                  ) : undefined
                }
                style={{
                  border: filters.designation.includes(item)
                    ? "1px solid #C6C6F7"
                    : "1px solid #F2F2F2",
                  borderRadius: "20px",
                  backgroundColor: filters.designation.includes(item)
                    ? "#F6F6FF"
                    : "transparent",
                  color: filters.designation.includes(item)
                    ? "#6C6CF7"
                    : "#898384",

                  padding: "6px 12px",
                }}
                closable={filters.designation.includes(item) && item !== "All"}
                onClick={() => toggleSelection("designation", item)}
                onClose={(e) => {
                  e.preventDefault();
                  toggleSelection("designation", item);
                }}
              >
                {item}
              </Tag>
            ))}
          </Space>
        </Collapse.Panel>
      </Collapse>
      {/* Rights Section with Collapse */}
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
              Rights
            </div>
          }
          key="2"
        >
          <Space wrap>
            {allOptions.rights?.map((item) => (
              <Tag
                className="cursor-pointer"
                key={item}
                color={filters.rights.includes(item) ? "#F6F6FF" : "default"}
                closeIcon={
                  filters.rights.includes(item) ? (
                    <span style={{ color: "#2B2829" }}>✖</span>
                  ) : undefined
                }
                style={{
                  border: filters.rights.includes(item)
                    ? "1px solid #C6C6F7"
                    : "1px solid #F2F2F2",
                  borderRadius: "20px",
                  backgroundColor: filters.rights.includes(item)
                    ? "#F6F6FF"
                    : "transparent",
                  color: filters.rights.includes(item) ? "#6C6CF7" : "#898384",

                  padding: "6px 12px",
                }}
                closable={filters.rights.includes(item) && item !== "All"}
                onClick={() => toggleSelection("rights", item)}
                onClose={(e) => {
                  e.preventDefault();
                  toggleSelection("rights", item);
                }}
              >
                {formatString(item)}
              </Tag>
            ))}
          </Space>
        </Collapse.Panel>
      </Collapse>
      {/* Service Line Section with Collapse */}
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
              Service Line
            </div>
          }
          key="3"
        >
          <Space wrap>
            {allOptions.serviceLine?.map((item) => (
              <Tag
                className="cursor-pointer"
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
      {/* Grade Section with Collapse */}
      {/* <Collapse
        defaultActiveKey={["4"]}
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
            <div className="text-[14px] font-semibold text-gray-800">Grade</div>
          }
          key="4"
        >
          <Space wrap>
            {allOptions.grade?.map((item) => (
              <Tag
                key={item}
                color={filters.grade.includes(item) ? "#F6F6FF" : "default"}
                closeIcon={
                  filters.grade.includes(item) ? (
                    <span style={{ color: "#2B2829" }}>✖</span>
                  ) : undefined
                }
                style={{
                  border: filters.grade.includes(item)
                    ? "1px solid #C6C6F7"
                    : "1px solid #F2F2F2",
                  borderRadius: "20px",
                  backgroundColor: filters.grade.includes(item)
                    ? "#F6F6FF"
                    : "transparent",
                  color: filters.grade.includes(item) ? "#6C6CF7" : "#898384",

                  padding: "6px 12px",
                }}
                closable={filters.grade.includes(item) && item !== "All"}
                onClick={() => toggleSelection("grade", item)}
                onClose={(e) => {
                  e.preventDefault();
                  toggleSelection("grade", item);
                }}
              >
                {item}
              </Tag>
            ))}
          </Space>
        </Collapse.Panel>
      </Collapse> */}
      {/* roles filtes */}
      <Collapse
        defaultActiveKey={["4"]}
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
            <div className="text-[14px] font-semibold text-gray-800">Roles</div>
          }
          key="4"
        >
          <Space wrap>
            {allOptions.roles?.map((item) => (
              <Tag
                className="cursor-pointer"
                key={item}
                color={filters.roles?.includes(item) ? "#F6F6FF" : "default"}
                closeIcon={
                  filters.roles?.includes(item) ? (
                    <span style={{ color: "#2B2829" }}>✖</span>
                  ) : undefined
                }
                style={{
                  border: filters.roles?.includes(item)
                    ? "1px solid #C6C6F7"
                    : "1px solid #F2F2F2",
                  borderRadius: "20px",
                  backgroundColor: filters.roles?.includes(item)
                    ? "#F6F6FF"
                    : "transparent",
                  color: filters.roles?.includes(item) ? "#6C6CF7" : "#898384",

                  padding: "6px 12px",
                }}
                closable={filters.roles?.includes(item) && item !== "All"}
                onClick={() => toggleSelection("roles", item)}
                onClose={(e) => {
                  e.preventDefault();
                  toggleSelection("roles", item);
                }}
              >
                {item}
              </Tag>
            ))}
          </Space>
        </Collapse.Panel>
      </Collapse>
      {/* Reporting Manager Section with Select */}
      <Collapse
        defaultActiveKey={["6"]}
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
              Reporting Manager
            </div>
          }
          key="6"
        >
          <div className="text-[12px] mb-2 text-[#898384]">
            Select Reporting Manager
          </div>

          <Select
            className="w-full"
            placeholder="Select Reporting Manager"
            onChange={(value) =>
              handleDropdownChange("reportingManager", value)
            }
            value={filters.reportingManager}
            allowClear
          >
            {allOptions.reportingManagers?.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
          </Select>
        </Collapse.Panel>
      </Collapse>
      {/* Sort By Section with Collapse */}
      <Collapse
        defaultActiveKey={["5"]}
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
          key="5"
        >
          <Space wrap>
            {allOptions.sortBy?.map((item) => (
              <Tag
                className="cursor-pointer"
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
      <div className="p-4 border-t border-gray-200 flex justify-center space-x-5 items-center mt-auto">
        <Button style={{ width: "100%" }} onClick={resetFilters}>
          Reset
        </Button>
        <Button
          disabled={!isFilterSelected}
          type="primary"
          onClick={handleApplyFilter}
          style={{ width: "100%" }}
        >
          Apply Filter
        </Button>
      </div>
    </>
  );
};

export default Filter;
