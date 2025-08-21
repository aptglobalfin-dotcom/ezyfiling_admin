import { Button, message, Select } from "antd";
import { Option } from "antd/es/mentions";
import React, { useEffect, useState } from "react";
import OrgTree from "../../components/OrgChart/OrgChart";
import { CONSTANTS } from "../../Constants";
import {
  fetchDesignations,
  fetchRoles,
  fetchServices,
} from "../AnalyticsPage/AnalyticsServices";
import axiosInstance from "../../utils/axiosInstance";
import { useSelector } from "react-redux";

const fetchOrganizationData = async (params) => {
  try {
    let url = "/api/v1/organization/user/tree?";

    if (params.roleIds) {
      url += `roleIds=${params.roleIds}&`;
    }
    if (params.countryIds) {
      url += `countryIds=${params.countryIds}&`;
    }
    if (params.serviceIds) {
      url += `serviceIds=${params.serviceIds}&`;
    }
    if (params.designationIds) {
      url += `designationIds=${params.designationIds}&`;
    }

    const response = await axiosInstance(url);
    return response.data.data;
  } catch {
    console.log("Failed to fetch organization data");
  }
};

const OrganisationTreePage = () => {
  // States for selected filters
  const [selectedFilters, setSelectedFilters] = useState({
    roleIds: [],
    service: [],
    designation: [],
  });
  const [designations, setDesignations] = useState([]);
  const [roles, setRoles] = useState([]);
  const [services, setServices] = useState([]);
  const [organizationData, setOrganizationData] = useState([]);
  const [compareOrganizationData, setcompareOrganizationData] = useState([]);
  const [isLoading , setIsLoading] = useState(false)
  const CountryIds = useSelector((state) => state.country?.selectedCountryIds);
  const checkIfAnyFilterApplied = () => {
    const hasAnyFilter = Object.values(selectedFilters).some(
      (arr) => arr.length > 0
    );
    if (hasAnyFilter) {
      return true;
    } else {
      return false;
    }
  };

  const handleClearFilter = () => {
    setSelectedFilters({
      roleIds: [],
      service: [],
      designation: [],
    });
  };

  useEffect(() => {
    setIsLoading(true);
    if (checkIfAnyFilterApplied()) {
      let params = {
        countryIds: getFilteredValue("country").join(","),
        serviceIds: getFilteredValue("service").join(","),
        designationIds: getFilteredValue("designation").join(","),
        roleIds: selectedFilters.roleIds.join(","),
      };
      fetchOrganizationData(params).then((data) =>
        setcompareOrganizationData(data)
      );
      setIsLoading(false)
    } else {
      setIsLoading(true)
      let params = {
        countryIds: CountryIds.join(","),
        serviceIds: "",
        designationIds: "",
        roleIds: "",
      };
      fetchOrganizationData(params).then((data) => setOrganizationData(data));
    }
    setIsLoading(false)
  }, [
    CountryIds,
    selectedFilters.roleIds,
    selectedFilters.service,
    selectedFilters.designation,
  ]);

  // Function to get filtered value
  const getFilteredValue = (key) => {
    return selectedFilters[key] || [];
  };

  // Function to handle filter change
  const handleFilterChange = (key, value) => {
    setSelectedFilters((prevFilters) => ({
      ...prevFilters,
      [key]: value,
    }));
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [designations, services, roles] = await Promise.all([
          fetchDesignations(),
          fetchServices(),
          fetchRoles(),
        ]);

        setDesignations(designations);
        setServices(services);
        setRoles(roles);
      } catch (error) {
        message.error(error.message);
      }
    };

    loadData();
  }, []);

  return (
    <div className="flex flex-col w-full h-full">
      <div className="text-[#151314] text-2xl font-normal leading-7 py-6 px-10">
        Organization Chart
      </div>
      <div className="flex gap-4 w-full px-10">
        {/* State Filter */}
        <Select
          mode="multiple"
          allowClear
          style={{ width: "100%" }}
          value={getFilteredValue("roleIds")}
          onChange={(value) => handleFilterChange("roleIds", value)}
          placeholder="Role"
        >
          {roles?.map((role) => (
            <Option key={role._id} value={role._id} label={role.name}>
              {CONSTANTS[role.name] || role.name}
            </Option>
          ))}
        </Select>
        {/* Service Filter */}
        <Select
          mode="multiple"
          allowClear
          style={{ width: "100%" }}
          value={getFilteredValue("service")}
          onChange={(value) => handleFilterChange("service", value)}
          placeholder="Service"
          optionFilterProp="children"
        >
          {services?.map((service) => (
            <Option key={service.id} value={service.id} label={service.name}>
              {CONSTANTS[service.name] || service.name}
            </Option>
          ))}
        </Select>
        {/* Designation Filter */}
        <Select
          mode="multiple"
          allowClear
          style={{ width: "100%" }}
          value={getFilteredValue("designation")}
          onChange={(value) => handleFilterChange("designation", value)}
          placeholder="Designation"
        >
          {designations?.map((designation) => (
            <Option key={designation._id} value={designation._id}>
              {designation.name}
            </Option>
          ))}
        </Select>

        {checkIfAnyFilterApplied() ? (
          <Button onClick={handleClearFilter} type="primary">Clear</Button>
        ) : (
          <Button disabled type="primary">
            Clear
          </Button>
        )}
      </div>

      {checkIfAnyFilterApplied() && (
        <div className="grid grid-cols-2 mx-10 py-4">
          <div class="text-[#151314] text-sm font-medium">
            Updated Organization Chart (2024-25)
          </div>
        </div>
      )}

      <div
        className={`border-t border-gray-200 grid ${
          checkIfAnyFilterApplied() ? "grid-cols-1" : "grid-cols-1 mt-4"
        } w-full overflow-hidden`}
      >
        {checkIfAnyFilterApplied() ? (
          <OrgTree isLoading={isLoading} data={compareOrganizationData || []} />
        ) : (
          <OrgTree isLoading={isLoading} data={organizationData || []} />
        )}
      </div>
    </div>
  );
};

export default OrganisationTreePage;
