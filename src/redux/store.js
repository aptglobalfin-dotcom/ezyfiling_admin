import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../redux/authSlice/authSlice";
import leadReducer from "../redux/LeadsSlice/LeadsSlice";
import uploadSlice from "../redux/UploadRequest/UploadRequest";
import uploadFileSlice from "../redux/UploadFileSlice/UploadFileSlice";
import countrySlice from "../redux/countryDataSlice/countryDataSlice";
import countryReducer from "../redux/countrySlice/countrySlice";
import countriesReducer from "../redux/countriesSlice/countriesSlice";
import analyticsReducer from "../redux/AnalyticsSlice/AnalyticsSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    lead: leadReducer,
    upload: uploadSlice,
    getInTouch: uploadFileSlice,
    countryData: countrySlice,
    country: countryReducer,
    analytics: analyticsReducer,
    countries: countriesReducer,
  },
});

export default store;
