import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import axiosInstance from "../../utils/axiosInstance";


// AsyncThunk to fetch required countries list
export const fetchCountriesList = createAsyncThunk(
  'countries/fetchCountriesList',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get('/api/v1/services/countries');
      if (response.data.success) {
        return response.data.data;
      } else {
        return rejectWithValue('Failed to fetch countries');
      }
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch countries');
    }
  }
);


// AsyncThunk to fetch country data
export const fetchCountries = createAsyncThunk(
  "countryData/fetchCountries",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("https://restcountries.com/v3.1/all");
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch countries."
      );
    }
  }
);

// AsyncThunk to fetch states (example for Universal Tutorial API if needed)
// Replace the URL with the correct endpoint for your state data
export const fetchStates = createAsyncThunk(
  "countryData/fetchStates",
  async (countryName, { rejectWithValue }) => {
    try {
      // You can replace this placeholder with your actual API for states
      const response = await axios.get(
        `https://example.com/api/states?country=${countryName}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch states."
      );
    }
  }
);

// Slice for country data
const countryDataSlice = createSlice({
  name: "countryData",
  initialState: {
    countries: [],
    states: [],
    status: "idle",
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCountries.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCountries.fulfilled, (state, action) => {
        state.loading = false;
        state.countries = action.payload;
      })
      .addCase(fetchCountries.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchStates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStates.fulfilled, (state, action) => {
        state.loading = false;
        state.states = action.payload;
      })
      .addCase(fetchStates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      //Required Country List 
      .addCase(fetchCountriesList.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCountriesList.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.requiredCountry = action.payload;
      })
      .addCase(fetchCountriesList.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export default countryDataSlice.reducer;
