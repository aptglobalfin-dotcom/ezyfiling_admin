import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../utils/axiosInstance";

export const uploadRequest = createAsyncThunk(
  "attachments/upload",
  async (files , { rejectWithValue }) => {
    try {
      const formData = new FormData();

      // Loop through each file and append it to the FormData
      Array.from(files).forEach((file) => {
        formData.append("files", file); // 'files' is the key for multiple files
      });

      // Sending the formData directly without wrapping it in an object
      const response = await axiosInstance.post(
        "/api/v1/attachments/upload", // Replace with your API endpoint
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data", // Correct content type
          },
        }
      );

      return response.data; // Return the response data from the API
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to upload files."
      );
    }
  }
);

const initialState = {
  fileData: null, // Store the uploaded file's response data (e.g., file URL, ID)
  loading: false, // Store loading state (if file is being uploaded)
  error: null, // Store any error messages
};

const uploadSlice = createSlice({
  name: "upload", // Slice name
  initialState, // Initial state
  reducers: {}, // No additional synchronous actions for now
  extraReducers: (builder) => {
    builder
      .addCase(uploadRequest.pending, (state) => {
        state.loading = true; // Set loading to true when request is pending
        state.error = null; // Reset error when uploading starts
      })
      .addCase(uploadRequest.fulfilled, (state, action) => {
        state.loading = false; // Set loading to false when the request is complete
        state.fileData = action.payload; // Store the response data (e.g., file URL or ID)
      })
      .addCase(uploadRequest.rejected, (state, action) => {
        state.loading = false; // Set loading to false when the request fails
        state.error = action.payload; // Store the error message if the upload fails
      });
  },
});

export default uploadSlice.reducer;
