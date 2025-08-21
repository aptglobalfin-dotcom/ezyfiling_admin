import axiosInstance from "../../utils/axiosInstance";

export const fetchDesignations = async () => {
  try {
    const response = await axiosInstance.get(
      "/api/v1/organization/designations"
    );
    return response.data.data;
  } catch (error) {
    console.log(
      error.response?.data?.message || "Failed to fetch designations"
    );
  }
};

export const fetchCountriesList = async () => {
  try {
    const response = await axiosInstance.get("/api/v1/services/countries");
    if (response.data.success) return response.data.data;
    console.log("Failed to fetch countries");
  } catch (error) {
    console.log(error.response?.data?.message || "Failed to fetch countries");
  }
};

export const fetchServices = async () => {
  try {
    const response = await axiosInstance.get("/api/v1/services");
    return response.data.data?.map((service) => ({
      name: service.name,
      id: service.id,
    }));
  } catch (error) {
    console.log(error.response?.data?.message || "Failed to fetch services");
  }
};

export const fetchRoles = async () => {
  try {
    const response = await axiosInstance.get("/api/v1/organization/roles");
    return response.data.data;
  } catch (error) {
    console.log(error.response?.data?.message || "Failed to fetch roles");
  }
};

export const fetchPermissions = async () => {
  try {
    const response = await axiosInstance.get("/api/v1/permissions");
    return response.data.data;
  } catch (error) {
    console.log(error.response?.data?.message || "Failed to fetch permissions");
  }
};

export const fetchTeams = async ({ search, countryIds, designationIds }) => {
  try {
    let url = `/api/v1/organization/user/team?`;
    if (search) {
      url += `search=${search}&`;
    }
    if (countryIds) {
      url += `countryIds=${countryIds}&`;
    }
    if (designationIds) {
      url += `designationIds=${designationIds}&`;
    }

    const response = await axiosInstance.get(url);
    return response.data.data;
  } catch (error) {
    console.log(error.response?.data?.message || "Failed to fetch teams");
  }
};
