import { Collapse, Select, Space, Tag } from "antd";
import React from "react";
import { DownOutlined, UpOutlined } from "@ant-design/icons";
import { indianState } from "../../utils/indiaStateList";
import { useSelector } from "react-redux";
import { CONSTANTS } from "../../Constants";

const { Option } = Select;

const WIPFilter = ({
  allOptions,
  filters,
  toggleSelection,
  handleDropdownChange,
  resetFilters,
  handleApplyFilter,
  isFilterSelected,
  setTeam,
  setTeamSearch,
  teams,
  setUserSearch,
  users,
  setUsers,
}) => {
  const { countries } = useSelector((state) => state.countries);
  const selectedCountryIds = useSelector(
    (state) => state.country.selectedCountryIds
  );
  
  const isIndiaSelected = () => {
    // Find India's ID in the countries array
    const india = countries?.data?.find(
      (country) => country.identifier === "INDIA"
    );

    return india ? selectedCountryIds.includes(india._id) : false;
  };

  const { role } = useSelector((state) => state.auth);

  return (
    <div className="flex flex-col h-full w-full">
      {" "}
      {/* Service Line Section with Collapse */}
      {(role === "Super Admin" || role === "Admin") && (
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
                  closable={
                    filters.serviceLine.includes(item) && item !== "All"
                  }
                  onClick={() => toggleSelection("serviceLine", item)}
                  onClose={(e) => {
                    e.preventDefault();
                    toggleSelection("serviceLine", item);
                  }}
                >
                  {item}
                </Tag>
              ))}
            </Space>
          </Collapse.Panel>
        </Collapse>
      )}
      {/* Reporting Country and State Section with Select */}
      {(role === "Super Admin" || role === "Admin") && (
        <div className="mt-auto">
          <div className="bg-white pb-4 rounded">
            {/* State Dropdown */}
            {isIndiaSelected() && (
              <>
                <div className="text-[16px] mb-2 text-[#898384] mt-4">
                  Select State
                </div>
                <Space wrap>
                  <Select
                    // disabled={
                    //   !filters?.country || IndiaId?._id !== filters?.country
                    // }
                    placeholder="Select State"
                    style={{
                      minWidth: "420px", // Full width
                      height: "40px", // Increased height of the input box itself
                    }}
                    onChange={(value) => handleDropdownChange("state", value)}
                    value={filters.state}
                    allowClear
                  >
                    {indianState?.map((item) => (
                      <Option key={item} value={item}>
                        {item}
                      </Option>
                    ))}
                  </Select>
                </Space>
              </>
            )}
          </div>
        </div>
      )}
      {/* Sort By Section with Collapse */}
      <div className="">
        {/* <Collapse
          defaultActiveKey={["10"]}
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
          {(role === "super admin" || role.toLowerCase() === "admin") && (
            <Collapse.Panel
              header={
                <div className="text-[14px] font-semibold text-gray-800">
                  Team
                </div>
              }
              key="10"
            >
              <Space wrap>
                <Select
                  className="w-[400px]"
                  onSearch={(e) => setTeamSearch(e)}
                  filterOption={false}
                  value={teams}
                  onChange={(e) => {
                    setTeam(e);
                    toggleSelection("teamIds", e?.value); // Use e?.value directly for single selection
                  }}
                  placeholder="Select Team"
                  labelInValue
                  optionLabelProp="label"
                >
                  {allOptions?.teams?.map((data) => (
                    <Option key={data.id} value={data.id} label={data.name}>
                      <div className="flex-grow p-2">
                        <p className="font-normal">{data.name}</p>
                      </div>
                    </Option>
                  ))}
                </Select>
              </Space>
            </Collapse.Panel>
          )}
        </Collapse> */}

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
                Assigned To
              </div>
            }
            key="3"
          >
            <Space wrap>
              <Select
                className="w-[400px]"
                mode="multiple"
                onSearch={(e) => setUserSearch(e)}
                filterOption={false}
                value={users}
                onChange={(e) => {
                  setUsers(e);
                  toggleSelection(
                    "assigneIds",
                    e?.map((data) => data?.value)?.join(",")
                  );
                }}
                placeholder="Select Team"
                labelInValue // Enable labelInValue to control displayed value
                optionLabelProp="label" // Use the `label` prop to display only the name
              >
                {allOptions?.users?.map((data) => (
                  <Option key={data.id} value={data.id} label={data.name}>
                    <div className="flex-grow p-2">
                      <p className="font-medium py-[6px] px-2 text-[#6F6FF7] text-xs w-fit bg-[#F6F6FF] border-[#C6C6F7] border rounded">
                        {data.designation}
                      </p>
                      <p className="font-normal">{data.name}</p>
                      <p className="text-xs text-[#898384]">
                        Country:{" "}
                        {data.countries
                          ? data.countries?.map((data) => data.name).join(", ")
                          : "N/A"}{" "}
                        | Service Line:{" "}
                        {data.service
                          ? data.service
                              ?.map((data) => CONSTANTS[data.name] || data.name)
                              .join(", ")
                          : "N/A"}
                      </p>
                    </div>
                  </Option>
                ))}
              </Select>
            </Space>
          </Collapse.Panel>
        </Collapse>
        {(role.toLowerCase() === "super admin" ||
          role.toLowerCase() === "admin") && (
          <Collapse
            defaultActiveKey={["10"]}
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
                  Team
                </div>
              }
              key="10"
            >
              <Space wrap>
                <Select
                  className="w-[400px]"
                  onSearch={(e) => setTeamSearch(e)}
                  filterOption={false}
                  value={teams}
                  onChange={(e) => {
                    setTeam(e);
                    toggleSelection("teamIds", e?.value); // Use e?.value directly for single selection
                  }}
                  placeholder="Select Team"
                  labelInValue
                  optionLabelProp="label"
                >
                  {allOptions?.teams?.map((data) => (
                    // <Option key={data.id} value={data.id} label={data.name}>
                    //   <div className="flex-grow p-2">
                    //     <p className="font-normal">{data.name}</p>
                    //   </div>
                    // </Option>
                    <Option key={data.id} value={data.id} label={data.name}>
                      <div className="flex-grow p-2">
                        <p className="font-medium py-[6px] px-2 text-[#6F6FF7] text-xs w-fit bg-[#F6F6FF] border-[#C6C6F7] border rounded">
                          {data.designation}
                        </p>
                        <p className="font-normal">{data.name}</p>
                        <p className="text-xs text-[#898384]">
                          Country:{" "}
                          {data.countries
                            ? data.countries
                                ?.map((data) => data.name)
                                .join(", ")
                            : "N/A"}{" "}
                          | Service Line:{" "}
                          {data.service
                            ? data.service
                                ?.map(
                                  (data) => CONSTANTS[data.name] || data.name
                                )
                                .join(", ")
                            : "N/A"}
                        </p>
                      </div>
                    </Option>
                  ))}
                </Select>
              </Space>
            </Collapse.Panel>
          </Collapse>
        )}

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
                    color: filters.sortBy.includes(item)
                      ? "#6C6CF7"
                      : "#898384",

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
      </div>
      {/* Buttons */}
      <div className="border-t h-full border-gray-200 py-3 flex items-end space-x-2">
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

export default WIPFilter;
