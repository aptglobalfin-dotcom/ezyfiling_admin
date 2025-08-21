import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";

let deviceData;

async function fetchBrowserData() {
  // Device type
  const deviceType = /Mobi|Android/i.test(navigator.userAgent)
    ? "mobile"
    : "desktop";

  // User agent
  const userAgent = navigator.userAgent;

  // Basic browser detection from userAgent
  const browser = (() => {
    if (userAgent.includes("Firefox")) return "Firefox";
    if (userAgent.includes("Chrome") && !userAgent.includes("Edg"))
      return "Chrome";
    if (userAgent.includes("Safari") && !userAgent.includes("Chrome"))
      return "Safari";
    if (userAgent.includes("Edg")) return "Edge";
    if (userAgent.includes("Opera") || userAgent.includes("OPR"))
      return "Opera";
    return "Unknown";
  })();

  // IP address
  let ipAddress;

  try {
    const response = await fetch("https://api.ipify.org?format=json");

    if (!response.ok) {
      console.log(`Network response was not ok: ${response.statusText}`);
    }

    const data = await response.json();
    ipAddress = data.ip;
  } catch (error) {
    console.error("Failed to fetch IP address:", error);
    ipAddress = null;
  }

  // Location (requires user consent)
  const location = await new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString(),
        });
      },
      (error) => {
        console.error("Error fetching location:", error);
        resolve(null); // Return null if location access is denied
      }
    );
  });

  // Consolidate all data
  return {
    deviceType,
    userAgent,
    ipAddress,
    browser,
    location,
  };
}

fetchBrowserData().then((data) => (deviceData = data));

// Async Thunk for Login
export const login = createAsyncThunk(
  "auth/login",
  async ({ email, password }, { dispatch, rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        "/api/v1/organization/auth/login",
        {
          email,
          password,
          ...deviceData,
        }
      );

      const { data } = response.data;
      // Return the user data and tokens
      return {
        user: data.user,
        role: data.user.role?.name || "Unknown", // Extract role
        tokens: data.tokens,
        reportingManagerData : data.user.reportingManagerData
      };
    } catch (error) {
      console.log(error);
      return rejectWithValue(error.response.data.message || "Login failed");
    }
  }
);

export const getUserDetails = createAsyncThunk(
  "auth/getUserDetails",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance("/api/v1/organization/user/me");
      const { data } = response.data;
      return data;
    } catch (error) {
      console.log(error);
      return rejectWithValue(error.response.data.message || "Login failed");
    }
  }
);

// Initial state with persisted data
const persistedAccessToken = localStorage.getItem("accessToken");
const persistedRefreshToken = localStorage.getItem("refreshToken");
const persistedUser = JSON.parse(localStorage.getItem("user")) || null;
const persistedRole = localStorage.getItem("role");

const authSlice = createSlice({
  name: "auth",
  initialState: {
    accessToken: persistedAccessToken || null,
    refreshToken: persistedRefreshToken || null,
    user: persistedUser || null,
    role: persistedRole || null,
    isAuthenticated: !!persistedAccessToken,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.accessToken = null;
      state.refreshToken = null;
      state.user = null;
      state.role = null;
      state.isAuthenticated = false;

      // Clear localStorage
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      localStorage.removeItem("role");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, { payload }) => {
        const { user, tokens, role, reportingManagerData } = payload;

        state.accessToken = tokens.accessToken;
        state.refreshToken = tokens.refreshToken;
        state.role = role;
        state.user = user;
        state.reportingManagerData = user; 
        state.isAuthenticated = true;
        state.loading = false;

        // Persist data in localStorage
        localStorage.setItem("accessToken", tokens.accessToken);
        localStorage.setItem("refreshToken", tokens.refreshToken);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("reportingMananger", JSON.stringify(reportingManagerData));
        localStorage.setItem("role", role);
      })
      .addCase(login.rejected, (state, { payload }) => {
        state.loading = false;
        state.error = payload;
      })
      .addCase(getUserDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.user = {
          ...action.payload,
          service: action.payload.service?.map((service) => service._id),
        };
        localStorage.setItem(
          "user",
          JSON.stringify({
            ...action.payload,
            service: action.payload.service?.map((service) => service._id),
          })
        );
      })
      .addCase(getUserDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
