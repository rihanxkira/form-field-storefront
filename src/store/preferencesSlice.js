import { createSlice } from '@reduxjs/toolkit';

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: {
    category: 'all',
    search: '',
    sort: 'featured',
    minimumRating: 0,
    maximumPrice: 1000,
  },
  reducers: {
    setCategory(state, action) {
      state.category = action.payload;
    },
    setSearch(state, action) {
      state.search = action.payload;
    },
    setSort(state, action) {
      state.sort = action.payload;
    },
    setMinimumRating(state, action) {
      state.minimumRating = action.payload;
    },
    setMaximumPrice(state, action) {
      state.maximumPrice = action.payload;
    },
    resetFilters() {
      return {
        category: 'all',
        search: '',
        sort: 'featured',
        minimumRating: 0,
        maximumPrice: 1000,
      };
    },
  },
});

export const {
  setCategory,
  setSearch,
  setSort,
  setMinimumRating,
  setMaximumPrice,
  resetFilters,
} = preferencesSlice.actions;
export default preferencesSlice.reducer;
