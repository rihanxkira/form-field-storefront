import {
  createAsyncThunk,
  createEntityAdapter,
  createSelector,
  createSlice,
} from '@reduxjs/toolkit';

const productsAdapter = createEntityAdapter();

export const fetchProducts = createAsyncThunk('products/fetchProducts', async (_, thunkAPI) => {
  const response = await fetch('https://fakestoreapi.com/products', {
    signal: thunkAPI.signal,
  });
  if (!response.ok) {
    throw new Error(`Products could not be loaded (${response.status}).`);
  }
  return response.json();
});

const productsSlice = createSlice({
  name: 'products',
  initialState: productsAdapter.getInitialState({
    status: 'idle',
    error: null,
  }),
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        productsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Something went wrong while loading products.';
      });
  },
});

export const productSelectors = productsAdapter.getSelectors((state) => state.products);
export const selectProductById = productSelectors.selectById;

export const selectProductFilters = (state) => state.preferences;
export const selectFilteredProducts = createSelector(
  [productSelectors.selectAll, selectProductFilters],
  (products, filters) => {
    const query = filters.search.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesSearch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      const matchesCategory =
        filters.category === 'all' || product.category === filters.category;
      const matchesRating = product.rating?.rate >= filters.minimumRating;
      const matchesPrice = product.price <= filters.maximumPrice;
      return matchesSearch && matchesCategory && matchesRating && matchesPrice;
    });

    return [...filtered].sort((a, b) => {
      if (filters.sort === 'price-low') return a.price - b.price;
      if (filters.sort === 'price-high') return b.price - a.price;
      if (filters.sort === 'rating') return (b.rating?.rate || 0) - (a.rating?.rate || 0);
      return a.id - b.id;
    });
  },
);

export default productsSlice.reducer;
