import React from "react";
import { Select } from "antd";
import { CONSTANTS } from "../../Constants";
import { useSelector } from "react-redux";

const { Option } = Select;

const Filters = ({ onFiltersChange, selectedFilters, data }) => {
  // const [userSearch, setUserSearch] = useState('')

  const userServices = useSelector((state) => state.auth?.user);

  const handleFilterChange = (key, value) => {
    // Check if the new value includes "All"
    if (value.includes("All")) {
      onFiltersChange({
        ...selectedFilters,
        [key]: ["All"],
      });
    } else {
      // Remove "All" if it exists in previous selection
      const filteredValue = value?.filter((v) => v !== "All");
      onFiltersChange({
        ...selectedFilters,
        [key]: filteredValue,
      });
    }
  };

  const getFilteredValue = (key) => {
    return selectedFilters[key]?.includes("All")
      ? []
      : selectedFilters[key] || [];
  };

  return (
    <div
      className="w-[60%]"
      style={{ display: "flex", gap: "10px", marginBottom: "20px" }}
    >
      {/* <Select
        mode="multiple"
        allowClear
        style={{ width: "100%" }}
        value={getFilteredValue("country")}
        onChange={(value) => handleFilterChange("country", value)}
        placeholder="Country"
      >
        {data?.countriesList?.map((country) => (
          <Option key={country._id} value={country._id}>
            {country.name}
          </Option>
        ))}
      </Select> */}

      {/* <Select
        mode="multiple"
        allowClear
        style={{ width: 150 }}
        value={getFilteredValue("state")}
        onChange={(value) => handleFilterChange("state", value)}
        disabled={
          !selectedFilters.country || selectedFilters.country.length === 0
        }
        placeholder="State - All"
      >
        <Option value="All">State - All</Option>
        
      </Select> */}

      <Select
        mode="multiple"
        allowClear
        style={{ width: "40%" }}
        value={getFilteredValue("service")}
        onChange={(value) => handleFilterChange("service", value)}
        placeholder="Service"
        optionFilterProp="children"
      >
        {data?.services
          ?.filter((data) => {
            if (userServices.role.name !== "Super Admin") {
              if (userServices?.service?.join(",")?.includes(data.id)) {
                return true;
              }
            } else {
              return true;
            }
          })
          ?.map((service) => (
            <Option key={service.id} value={service.id} label={service.name}>
              {CONSTANTS[service.name] || service.name}
            </Option>
          ))}
      </Select>

      {/* <Select
        required
        labelRender={true}
        label="Per hr Price"
        filterOption={false}
        onChange={(e) => {
          // updatePaymentsData(e.value, "partner");
        }}
        onSearch={(e) => setUserSearch(e)}
        showSearch={true}
        placeholder="Select Partner"
        labelInValue // Enable labelInValue to control displayed value
        optionLabelProp="label" // Use the `label` prop to display only the name
        errorMessage={"ffff"}
      >
        {data?.users?.map((data) => (
          <Option key={data.id} value={data.id} label={data.name}>
            <div
              className="flex-grow p-2"
            >
              <p className="font-medium py-[6px] px-2 text-[#6F6FF7] text-xs w-fit bg-[#F6F6FF] border-[#C6C6F7] border rounded">
                {data.designation}
              </p>
              <p className="font-normal">{data.name}</p>
              <p className="text-xs text-[#898384]">
                Country:{" "}
                {data.countries
                  ? data.countries
                      ?.map((data) => CONSTANTS[data.name] || data.name)
                      .join(", ")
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
      </Select> */}

      {/* <Select
        mode="multiple"
        allowClear
        style={{ width: 150 }}
        value={getFilteredValue("designation")}
        onChange={(value) => handleFilterChange("designation", value)}
        placeholder="Designation"
      >
        {data?.designations?.map((designation) => (
          <Option key={designation._id} value={designation._id}>
            {designation.name}
          </Option>
        ))}
      </Select> */}

      {/* <Select
        mode="multiple"
        allowClear
        filterOption={false}
        style={{ width: "100%" }}
        value={getFilteredValue("team")}
        onChange={(value) => handleFilterChange("team", value)}
        placeholder="Team"
      >
        {data?.teams?.users?.map((data) => (
          <Option key={data._id} value={data._id} label={data.name}>
            <span className="font-normal">{data.name}</span>
            <p className="text-xs text-[#898384]">
              Country:{" "}
              {data.countries
                ? data.countries
                    ?.map((data) => CONSTANTS[data.name] || data.name)
                    .join(", ")
                : "N/A"}{" "}
              | Service Line:{" "}
              {data.service
                ? data.service
                    ?.map((data) => CONSTANTS[data.name] || data.name)
                    .join(", ")
                : "N/A"}
            </p>
          </Option>
        ))}
      </Select> */}
    </div>
  );
};

export default Filters;
