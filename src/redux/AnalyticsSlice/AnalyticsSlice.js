import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";

// Async thunk to fetch revenue data
export const fetchRevenue = createAsyncThunk(
  "analytics/fetchRevenue",
  async (data, { rejectWithValue, getState }) => {
    try {
      const user = getState().auth.user;

      let url = "/api/v1/payments/analytics/revenue?";

      if (
        data.endDate &&
        data.startDate &&
        !data.endDate1 &&
        !data.startDate1 &&
        !data.isCompare
      ) {
        url += `startDate=${data.startDate}&endDate=${data.endDate}&`;
      }

      if (data.endDate1 && data.startDate1 && data.endDate && data.startDate) {
        url += `startDate=${data.startDate}&endDate=${data.endDate}&startDate1=${data.startDate1}&endDate1=${data.endDate1}&`;
      }

      if (user.role.name === "Super Admin") {
        if (data.serviceIds) {
          url += `serviceIds=${data.serviceIds}&`;
        }
      } else {
        if (user.service) {
          if (data.serviceIds) {
            url += `serviceIds=${data.serviceIds}&`;
          } else {
            url += `serviceIds=${user.service}&`;
          }
        }
      }

      if (data.countryIds) {
        url += `countryIds=${data.countryIds}&`;
      }

      if (data.timeAggregation) {
        url += `timeAggregation=${data.timeAggregation}&`;
      }

      if (data.teamsIds) {
        url += `teamIds=${data.teamsIds}&`;
      }

      const response = await axiosInstance.get(url);
      return response.data.data;
    } catch (error) {
      // Reject with the error message
      console.log(
        error.response?.data?.message || "Failed to fetch revenue data"
      );
    }
  }
);

// Async thunk to fetch tickets data
export const fetchTickets = createAsyncThunk(
  "analytics/fetchTickets",
  async (data, { rejectWithValue, getState }) => {
    try {
      const user = getState().auth.user;
      let url = "/api/v1/leads/analytics/tickets?";

      if (data.type && data.type !== "ALL") {
        url += `type=${data.type}&`;
      }

      if (
        data.endDate &&
        data.startDate &&
        !data.endDate1 &&
        !data.startDate1 &&
        !data.isCompare
      ) {
        url += `startDate=${data.startDate}&endDate=${data.endDate}&`;
      }

      if (data.countryIds) {
        url += `countryIds=${data.countryIds}&`;
      }

      if (data.endDate1 && data.startDate1 && data.endDate && data.startDate) {
        url += `startDate=${data.startDate}&endDate=${data.endDate}&startDate1=${data.startDate1}&endDate1=${data.endDate1}&`;
      }

      if (data.timeAggregation) {
        url += `timeAggregation=${data.timeAggregation}&`;
      }

      if (user.role.name === "Super Admin") {
        if (data.serviceIds) {
          url += `serviceIds=${data.serviceIds}&`;
        }
      } else {
        if (user.service) {
          if (data.serviceIds) {
            url += `serviceIds=${data.serviceIds}&`;
          } else {
            url += `serviceIds=${user.service}&`;
          }
        }
      }

      const response = await axiosInstance.get(url);
      return response.data.data;
    } catch (error) {
      console.log(
        error.response?.data?.message || "Failed to fetch tickets data"
      );
    }
  }
);

const initialState = {
  revenue: [],
  tickets: [],
  status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  ticketsStatus: "idle",
  ticketsError: null,
};

const analyticsSlice = createSlice({
  name: "analytics",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRevenue.pending, (state) => {
        state.status = "loading";
        state.error = null; // Clear any previous errors
      })
      .addCase(fetchRevenue.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.revenue = action.payload;
      })
      .addCase(fetchRevenue.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message; // Set the error message
      })
      .addCase(fetchTickets.pending, (state) => {
        state.ticketsStatus = "loading";
        state.ticketsError = null;
      })
      .addCase(fetchTickets.fulfilled, (state, action) => {
        state.ticketsStatus = "succeeded";
        state.tickets = action.payload;
      })
      .addCase(fetchTickets.rejected, (state, action) => {
        state.ticketsStatus = "failed";
        state.ticketsError = action.error.message;
      });
  },
});

export default analyticsSlice.reducer;
