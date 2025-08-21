import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  selectedCountryIds: [],
};

const countrySlice = createSlice({
  name: 'country',
  initialState,
  reducers: {
    setSelectedCountryIds: (state, action) => {
      state.selectedCountryIds = action.payload;
    },
      clearSelectedCountryIds: (state) => {
      state.selectedCountryIds = []; 
    },
  },
});

export const { setSelectedCountryIds ,clearSelectedCountryIds} = countrySlice.actions;
export default countrySlice.reducer;