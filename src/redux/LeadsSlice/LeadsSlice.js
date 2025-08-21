// src/features/leads/leadsSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";
import { uploadRequest } from "../UploadRequest/UploadRequest";

// get timeline by lead id
export const getLeadTimelineById = createAsyncThunk(
  "leads/getLeadTimelineById",
  async (leadId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/api/v1/leads/${leadId}/timeline`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Create AsyncThunk to fetch data from the API
export const fetchAllLeads = createAsyncThunk(
  "allLeads/fetchLeads",
  async (
    { status, search, filter, leadType, countryIds },
    { rejectWithValue, getState }
  ) => {
    const user = getState();
    const userServices = user.auth.user;
    const ser = userServices?.service;

    let url = `/api/v1/leads?leadType=${leadType}&page=${1}&limit=${1000000}`;

    if (status && status.toLowerCase() !== "all" && status !== null) {
      url += `&status=${status}`;
    }

    if (search && search.trim() !== "") {
      url += `&search=${search}`;
    }

    if (filter && filter.service) {
      if (userServices.role.name === "Super Admin" || filter.service) {
        url += `&serviceIds=${filter.service}`;
      } else {
        url += `&serviceIds=${ser.join(",")}`;
      }
    }

    if (
      user?.auth?.role?.toLowerCase() === "admin" ||
      user?.auth?.role?.toLowerCase() === "super admin"
    ) {
      if (filter && filter.teamId) {
        url += `&teamId=${filter.teamId}`;
      }
    } else {
      url += `&teamId=${user?.auth?.user.id}`;
    }

    if (filter && filter.country) {
      url += `&country=${filter.country}`;
    }
    if (filter && filter.state) {
      url += `&state=${filter.state}`;
    }

    if (filter && filter.sort) {
      url += `&latest=${filter.sort}`;
    }
    if (filter && filter.priority) {
      url += `&priority=${filter.priority}`;
    }
    if (countryIds?.length > 0) {
      url += `&countryIds=${countryIds.join(",")}`;
    }

    try {
      const response = await axiosInstance.get(url);
      return response.data;
    } catch (error) {
      console.error("Error fetching leads:", error);
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

// Create AsyncThunk to fetch data from the API
export const fetchLeads = createAsyncThunk(
  "leads/fetchLeads",
  async (
    { page, limit, status, search, filter, leadType, countryIds },
    { rejectWithValue, getState }
  ) => {
    const user = getState();
    const userServices = user.auth.user;
    const ser = userServices?.service;

    let url = `/api/v1/leads?leadType=${leadType}&page=${page}&limit=${limit}`;

    if (status && status.toLowerCase() !== "all" && status !== null) {
      url += `&status=${status}`;
    }

    if (search && search.trim() !== "") {
      url += `&search=${search}`;
    }

    if (userServices.role.name === "Super Admin" && filter?.service) {
      url += `&serviceIds=${filter?.service}`;
    } else {
      if (userServices.role.name !== "Super Admin" && ser.length > 0) {
        if (filter?.service) {
          url += `&serviceIds=${filter?.service}`;
        } else {
          url += `&serviceIds=${ser.join(",")}`;
        }
      }
    }

    if (filter && filter.country) {
      url += `&country=${filter.country}`;
    }

    if (
      user?.auth?.role?.toLowerCase() === "admin" ||
      user?.auth?.role?.toLowerCase() === "super admin"
    ) {
      if (filter && filter.teamId) {
        url += `&teamId=${filter.teamId}`;
      }
    } else {
      url += `&teamId=${user?.auth?.user.id}`;
    }

    if (filter && filter.state) {
      url += `&state=${filter.state}`;
    }

    if (filter && filter.sort) {
      url += `&latest=${filter.sort}`;
    }
    if (filter && filter.priority) {
      url += `&priority=${filter.priority}`;
    }
    if (filter && filter.countryIds) {
      url += `&priority=${filter.countryIds}`;
    }

    if (countryIds?.length > 0) {
      url += `&countryIds=${countryIds.join(",")}`;
    }

    if (filter && filter.assigneIds) {
      url += `&assigneeIds=${filter.assigneIds}`;
    }

    try {
      const response = await axiosInstance.get(url);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Create AsyncThunk to update consultant assignment
export const fetchServiceLines = createAsyncThunk(
  "leads/serviceLines",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/api/v1/services`);
      return response?.data?.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);
// Create AsyncThunk to update consultant assignment
export const updateConsultant = createAsyncThunk(
  "leads/updateConsultant",
  async ({ leadId, consultantId,  percentageShare }, { dispatch, rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(
        `/api/v1/leads/${leadId}/assign`,
        {
          newAssigneeId: consultantId,
          ...(percentageShare && { percentageShare : parseInt(percentageShare) }),
        }
      );
      dispatch(getConsultantList());
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getConsultantList = createAsyncThunk(
  "leads/getConsultantList",
  async (filters, { rejectWithValue, getState }) => {

    const user = getState();
    try {
      let url = `/api/v1/organization/user?`;

      // Add query parameters only if they exist
      if (filters.designation) {
        url += `&designationIds=${filters.designation}`;
      }

      if (
        user?.auth?.role?.toLowerCase() !== "super admin" &&
        user?.auth?.role?.toLowerCase() !== "admin"
      ) {
        url += `&teamId=${user?.auth?.user?.id}`;
      }
      

      if (filters.searchText) {
        url += `&search=${filters.searchText}`;
      }

      if (filters.limit) {
        url += `&limit=${filters.limit}`;
      }

      if (filters.roleIds) {
        url += `&roleIds=${filters.roleIds}`;
      }

      if (filters.country) {
        url += `&countryIds=${filters.country}`;
      }

      if (filters.state) {
        url += `&state=${filters.state}`;
      }


      if (user?.auth?.role?.toLowerCase() === "super admin") {
        if (filters?.serviceLine?.length > 0) {
          url += `&serviceIds=${filters.serviceLine.join(",")}`;
        }
      } else if (user?.auth?.role?.toLowerCase() === "admin") {
        if (filters?.serviceLine?.length > 0) {
          url += `&serviceIds=${filters.serviceLine.join(",")}`;
        } else {
          url += `&serviceIds=${user?.auth?.user?.service?.join(',')}`; // Replace 123 with your default service ID
        }
      } else {
        if (filters?.serviceLine?.length > 0) {
          url += `&serviceIds=${filters.serviceLine.join(",")}`;
        }
      }
      

      // Remove the trailing '&' if present
      if (url.endsWith("&")) {
        url = url.slice(0, -1);
      }

      const response = await axiosInstance.get(url);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getLeadById = createAsyncThunk(
  "leads/getLeadById",
  async (leadId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/api/v1/leads/${leadId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const verifyDocument = createAsyncThunk(
  "leads/verifyDocument",
  async (
    { documentId, status, comment, leadId },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.patch(
        `/api/v1/leads/documents/${documentId}/verify`,
        {
          isVerified: status === "VERIFIED" ? true : false,
          status: status,
          remarks: status === "VERIFIED" ? "Approved" : comment,
        }
      );
      dispatch(getLeadById(leadId));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Create AsyncThunk to send lead chat
export const sendLeadChat = createAsyncThunk(
  "leads/sendLeadChat",
  async ({ leadId, message, files }, { dispatch, rejectWithValue }) => {
    try {
      let attachmentIds = [];
      const res = await dispatch(uploadRequest(files));
      if (res?.error?.message !== "Rejected") {
        for (let i = 0; i < res.payload.length; i++) {
          attachmentIds.push(res.payload[i].id);
        }
      }
      if (message === "" && !files.length) {
        alert("Please enter a message or upload a file");
        return;
      }
      const response = await axiosInstance.post(
        `/api/v1/leads/${leadId}/chat`,
        {
          message:
            message === "" && files.length ? "Documents Uploaded" : message,
          senderType: "OrganizationUser",
          attachmentIds: attachmentIds.length ? attachmentIds : [],
        }
      );
      dispatch(getLeadChat(leadId));
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Create AsyncThunk to send lead chat
export const getLeadChat = createAsyncThunk(
  "leads/getLeadChat",
  async (leadId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/api/v1/leads/${leadId}/chats`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Create AsyncThunk to get lead counts
export const getLeadsCount = createAsyncThunk(
  "leads/getLeadsCount",
  async (
    { leadType, countryIds = [], serviceIds = [], assigneIds = [], teamId = []},
    { rejectWithValue, getState }
  ) => {
    const user = getState();
    const userServices = user.auth.user;
    const ser = userServices?.service;
    
    try {
      // Prepare query parameters
      let queryParams = `leadType=${leadType}`;
      if (countryIds?.length > 0) {
        queryParams += `&countryIds=${countryIds.join(",")}`;
      }
      
      if (teamId?.length) {
        queryParams += `&teamId=${teamId.join(",")}`;
      }

      if (assigneIds?.length > 0) {
        queryParams += `&assigneeIds=${assigneIds.join(",")}`;
      }

      if (
        user?.auth?.role?.toLowerCase() === "admin" ||
        user?.auth?.role?.toLowerCase() === "super admin"
      ) {
      } else {
        queryParams += `&teamId=${user?.auth?.user.id}`;
      }
            
      if (userServices.role.name === "Super Admin" && serviceIds.length > 0) {
        queryParams += `&serviceIds=${serviceIds}`;
      } else {
        if (userServices.role.name !== "Super Admin" && ser.length > 0) {
          if (serviceIds.length > 0) {
            queryParams += `&serviceIds=${serviceIds}`;
          } else {
            if (userServices.role.name !== "Super Admin") {
              queryParams += `&serviceIds=${ser.join(",")}`;
            }
          }
        }
      }


      const response = await axiosInstance.get(
        `/api/v1/leads/analytics/counts?${queryParams}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

// Create AsyncThunk to change the status in WIP leads

export const statusChange = createAsyncThunk(
  "leads/statusChange",
  async (
    { leadId, toStatus, comment, status, leadType },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.patch(
        `/api/v1/leads/${leadId}/status`,
        {
          status: toStatus,
          comment,
        }
      );
      if (response) {
        await dispatch(
          fetchLeads({ page: 1, limit: 10, status: status, leadType: leadType })
        );
        await dispatch(getLeadsCount());
      }
      return response.data;
    } catch (error) {
      console.error("Error updating status:", error);
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

// service api
export const fetchServices = createAsyncThunk(
  "services/fetchServices",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/api/v1/services");
      const serviceData = response.data.data?.map((service) => ({
        name: service.name,
        id: service.id,
      }));
      return serviceData;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message || "Failed to load service data!"
      );
    }
  }
);

export const fetchDesignations = createAsyncThunk(
  "designation/fetchDesignations",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        "/api/v1/organization/designations"
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  }
);

// Create the slice
const leadsSlice = createSlice({
  name: "leads",
  initialState: {
    allLeads: [],
    services: [],
    designations: [],
    leads: [],
    consultants: [],
    serviceLines: {
      data: [],
      loading: false,
      error: null,
    },
    consultantResponse: null,
    selectedLead: null,
    loading: false,
    error: null,
    updateStatus: null,
    documentVerification: {
      status: null,
      loading: false,
      error: null,
      data: null,
    },
    timeline: {
      data: null,
      loading: false,
      error: null,
    },
    chat: null,
    getChat: null,
    leadsCount: {
      data: null,
      loading: false,
      error: null,
    },
  },
  reducers: {
    emptyLeads: (state) => {
      state.leads = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Leads
      .addCase(fetchLeads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeads.fulfilled, (state, action) => {
        state.loading = false;
        state.leads = action.payload;
      })
      .addCase(fetchLeads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Consultant
      .addCase(updateConsultant.pending, (state) => {
        state.updateStatus = "loading";
        state.error = null;
      })
      .addCase(updateConsultant.fulfilled, (state, action) => {
        state.updateStatus = "success";
        state.consultantResponse = action.payload;
      })
      .addCase(updateConsultant.rejected, (state, action) => {
        state.updateStatus = "failed";
        state.error = action.payload;
      })
      // Get Consultant List
      .addCase(getConsultantList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getConsultantList.fulfilled, (state, action) => {
        state.loading = false;
        state.consultants = action.payload;
      })
      .addCase(getConsultantList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add cases for getLeadById
      .addCase(getLeadById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getLeadById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedLead = action.payload;
      })
      .addCase(getLeadById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add cases for verifyDocument
      .addCase(verifyDocument.pending, (state) => {
        state.documentVerification.loading = true;
        state.documentVerification.error = null;
      })
      .addCase(verifyDocument.fulfilled, (state, action) => {
        state.documentVerification.loading = false;
        state.documentVerification.status = "success";
        state.documentVerification.data = action.payload;
      })
      .addCase(verifyDocument.rejected, (state, action) => {
        state.documentVerification.loading = false;
        state.documentVerification.status = "failed";
        state.documentVerification.error = action.payload;
      })
      // Add cases for getLeadTimelineById
      .addCase(getLeadTimelineById.pending, (state) => {
        state.timeline.loading = true;
        state.timeline.error = null;
      })
      .addCase(getLeadTimelineById.fulfilled, (state, action) => {
        state.timeline.loading = false;
        state.timeline.data = action.payload;
      })
      .addCase(getLeadTimelineById.rejected, (state, action) => {
        state.timeline.loading = false;
        state.timeline.error = action.payload;
      })
      // Add cases for sendLeadChat
      .addCase(sendLeadChat.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendLeadChat.fulfilled, (state, action) => {
        state.loading = false;
        state.chat = action.payload; // Assuming the response contains updated chat data
      })
      .addCase(sendLeadChat.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to send chat message.";
      });

    // Handle getLeadChat
    builder
      .addCase(getLeadChat.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getLeadChat.fulfilled, (state, action) => {
        state.loading = false;
        state.getChat = action.payload; // Assuming the response contains the chat data
      })
      .addCase(getLeadChat.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch chat messages.";
      })
      // Add cases for getLeadsCount
      .addCase(getLeadsCount.pending, (state) => {
        state.leadsCount.loading = true;
        state.leadsCount.error = null;
      })
      .addCase(getLeadsCount.fulfilled, (state, action) => {
        state.leadsCount.loading = false;
        state.leadsCount.data = action.payload;
      })
      .addCase(getLeadsCount.rejected, (state, action) => {
        state.leadsCount.loading = false;
        state.leadsCount.error = action.payload;
      })
      //add cases for serviceLines
      .addCase(fetchServiceLines.pending, (state) => {
        state.serviceLines.loading = true;
        state.serviceLines.error = null;
      })
      .addCase(fetchServiceLines.fulfilled, (state, action) => {
        state.serviceLines.loading = false;
        state.serviceLines.data = action.payload;
      })
      .addCase(fetchServiceLines.rejected, (state, action) => {
        state.serviceLines.loading = false;
        state.serviceLines.error = action.payload;
      })
      // add cases for ServiceLine
      .addCase(fetchServices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchServices.fulfilled, (state, action) => {
        state.loading = false;
        state.services = action.payload;
      })
      .addCase(fetchServices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add cases for fetch all leads
      .addCase(fetchAllLeads.pending, (state) => {
        state.fetchLeadsLoading = true;
        state.fetchLeadsError = null;
      })
      // Handle fulfilled state
      .addCase(fetchAllLeads.fulfilled, (state, action) => {
        state.fetchLeadsLoading = false;
        state.allLeads = action.payload; // Update allLeads with fetched data
      })
      // Handle rejected state
      .addCase(fetchAllLeads.rejected, (state, action) => {
        state.fetchLeadsLoading = false;
        state.fetchLeadsError = action.payload;
      })
      // Add cases for fetch designations
      .addCase(fetchDesignations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDesignations.fulfilled, (state, action) => {
        state.loading = false;
        state.designations = action.payload;
      })
      .addCase(fetchDesignations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { emptyLeads } = leadsSlice.actions;
export default leadsSlice.reducer;
