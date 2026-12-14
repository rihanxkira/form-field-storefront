import { createSelector, createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) existing.quantity += 1;
      else state.items.push({ ...product, quantity: 1 });
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload;
      const item = state.items.find((product) => product.id === id);
      if (!item) return;
      if (quantity <= 0) state.items = state.items.filter((product) => product.id !== id);
      else item.quantity = quantity;
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;
export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
);
export const selectCartTotals = createSelector([selectCartItems], (items) => {
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const discount = subtotal >= 100 ? subtotal * 0.1 : 0;
  const taxableAmount = subtotal - discount;
  const tax = taxableAmount * 0.08;
  return {
    subtotal,
    discount,
    tax,
    total: taxableAmount + tax,
  };
});

export default cartSlice.reducer;
