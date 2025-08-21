import axiosInstance from "../utils/axiosInstance";

export const fetchRoles = async () => {
  const url = "/api/v1/organization/roles";

  try {
    const response = await axiosInstance.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching roles:", error);
    throw error;
  }
};
export const fetchPermissions = async () => {
  const url = "/api/v1/organization/permissions";

  try {
    const response = await axiosInstance.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching permissions:", error);
    throw error;
  }
};




export const getUsers = async (page = 1, limit = 10000000, latest = true,search = '') => {
  try {
    const response = await axiosInstance.get('/api/v1/organization/user', {
      params: { page, limit, latest, search  },
   
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};
