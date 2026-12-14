import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { clearCart, selectCartItems, selectCartTotals } from './cartSlice';

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async (_, { getState, rejectWithValue }) => {
    const state = getState();
    const items = selectCartItems(state);
    if (!state.auth.user) return rejectWithValue('Sign in before placing your order.');
    if (items.length === 0) return rejectWithValue('Your bag is empty.');
    await new Promise((resolve) => setTimeout(resolve, 650));
    const totals = selectCartTotals(state);
    return {
      id: `FF-${Date.now().toString().slice(-7)}`,
      placedAt: new Date().toISOString(),
      items: items.map((item) => ({ ...item })),
      totals,
    };
  },
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { history: [], status: 'idle', error: null, latestOrder: null },
  reducers: {
    clearLatestOrder(state) {
      state.latestOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.latestOrder = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.latestOrder = action.payload;
        state.history.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message || 'We could not place your order.';
      });
  },
});

export const { clearLatestOrder } = ordersSlice.actions;
export const clearCartAfterOrder = (storeAPI) => (next) => (action) => {
  const result = next(action);
  if (placeOrder.fulfilled.match(action)) storeAPI.dispatch(clearCart());
  return result;
};
export default ordersSlice.reducer;
