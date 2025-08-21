import React from "react";
import { Modal, Select, Button, Form } from "antd";
import { CONSTANTS } from "../../../Constants";
import { indianState } from "../../../utils/indiaStateList";

const { Option } = Select;

const FilterAssignConsultant = ({
  allOptions,
  filters,
  handleDropdownChange,
  resetFilters,
  handleApplyFilter,
  isFilterSelected,
  setVisibleFilterModal,
  visibleFilterModal,
}) => {


const IndiaId = allOptions?.country?.find((country) => country.name === "India");

  return (
    <Modal
      title="Filters & Sorting"
      visible={visibleFilterModal}
      onCancel={() => setVisibleFilterModal(false)}
      footer={null}
      centered
    >
      <Form layout="vertical">
        {/* Service Line Multi-Select */}
        <Form.Item label="Select Service">
          <Select
            mode="multiple"
            value={filters?.serviceLine || []} // Ensure value is always an array
            onChange={(value) => handleDropdownChange("serviceLine", value)} // Debugging log
            placeholder="Select Service"
            allowClear
          >
            {allOptions?.serviceLine?.map((item) => (
              <Option key={item.id} value={item.id}>
                {CONSTANTS[item.name] || item.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        {/* Designation Dropdown */}
        <Form.Item label="Select Designation">
          <Select
            value={filters?.designation}
            onChange={(value) => handleDropdownChange("designation", value)}
            placeholder="Select Designation"
            allowClear
          >
            {allOptions?.designation?.map((item) => (
              <Option key={item._id} value={item._id}>
                {item.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        {/* Team Dropdown */}
        <Form.Item label="Select Team">
          <Select
            value={filters?.team}
            onChange={(value) => handleDropdownChange("team", value)}
            placeholder="Select Team"
            allowClear
          >
            {allOptions?.team?.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
          </Select>
        </Form.Item>

        {/* Country Dropdown */}
        <Form.Item label="Select Country">
          <Select
            value={filters?.country}
            onChange={(value) => handleDropdownChange("country", value)}
            placeholder="Select Country"
            allowClear
          >
            {allOptions?.country?.map((item) => (
              <Option key={item._id} value={item._id}>
                {item.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        {/* State Dropdown */}
        <Form.Item label="Select State">
          <Select
            disabled={!filters?.country || IndiaId?._id !== filters?.country}
            value={filters?.state}
            onChange={(value) => handleDropdownChange("state", value)}
            placeholder="Select State"
            allowClear
          >
            {indianState?.map((item) => (
              <Option key={item} value={item}>
                {item}
              </Option>
            ))}
          </Select>
        </Form.Item>

        {/* Action Buttons */}
        <div className="flex justify-end">
          <Button onClick={resetFilters} type="default">
            Reset
          </Button>
          <Button
            className="ml-2"
            onClick={() => {
              setVisibleFilterModal(false);
              handleApplyFilter();
            }}
            type="primary"
            disabled={!isFilterSelected}
          >
            Apply Filter
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default FilterAssignConsultant;
