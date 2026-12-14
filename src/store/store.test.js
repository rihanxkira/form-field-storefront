import { describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer, { addToCart, selectCartTotals, updateQuantity } from './cartSlice';
import authReducer, { login } from './authSlice';
import ordersReducer, { placeOrder, clearCartAfterOrder } from './ordersSlice';
import { fetchProducts, selectFilteredProducts } from './productsSlice';
import preferencesReducer, { setCategory, setSearch } from './preferencesSlice';
import productsReducer from './productsSlice';

const sampleProducts = [
  { id: 1, title: 'Linen throw', description: 'Soft woven blanket', category: 'home', price: 60, rating: { rate: 4.5, count: 10 } },
  { id: 2, title: 'Daily tote', description: 'A practical bag', category: 'accessories', price: 20, rating: { rate: 3.8, count: 7 } },
];

describe('cart reducers and selectors', () => {
  it('updates quantities and calculates collection discount, tax, and total', () => {
    let state = cartReducer(undefined, addToCart({ ...sampleProducts[0] }));
    state = cartReducer(state, addToCart({ ...sampleProducts[0] }));
    state = cartReducer(state, updateQuantity({ id: 1, quantity: 2 }));
    const totals = selectCartTotals({ cart: state });
    expect(state.items[0].quantity).toBe(2);
    expect(totals.subtotal).toBe(120);
    expect(totals.discount).toBe(12);
    expect(totals.tax).toBeCloseTo(8.64);
    expect(totals.total).toBeCloseTo(116.64);
  });
});

describe('memoized product filtering', () => {
  it('filters by category and search query', () => {
    const store = configureStore({
      reducer: { products: productsReducer, preferences: preferencesReducer },
      preloadedState: {
        products: { ids: [1, 2], entities: { 1: sampleProducts[0], 2: sampleProducts[1] }, status: 'succeeded', error: null },
        preferences: { category: 'home', search: '', sort: 'featured', minimumRating: 0, maximumPrice: 1000 },
      },
    });
    store.dispatch(setSearch('linen'));
    expect(selectFilteredProducts(store.getState()).map((product) => product.id)).toEqual([1]);
    store.dispatch(setCategory('accessories'));
    expect(selectFilteredProducts(store.getState())).toEqual([]);
  });
});

describe('async request states', () => {
  it('tracks a successful product request', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sampleProducts,
    }));
    const store = configureStore({ reducer: { products: productsReducer } });
    expect(store.getState().products.status).toBe('idle');
    await store.dispatch(fetchProducts());
    expect(store.getState().products.status).toBe('succeeded');
    expect(store.getState().products.ids).toEqual([1, 2]);
    vi.unstubAllGlobals();
  });

  it('exposes rejected login details in auth state', async () => {
    const store = configureStore({ reducer: { auth: authReducer } });
    await store.dispatch(login({ email: 'wrong@example.com', password: 'nope' }));
    expect(store.getState().auth.status).toBe('failed');
    expect(store.getState().auth.error).toMatch(/do not match/);
  });

  it('creates an order and empties the cart after a successful checkout', async () => {
    const store = configureStore({
      reducer: { auth: authReducer, cart: cartReducer, orders: ordersReducer },
      preloadedState: { auth: { user: { name: 'Alex Morgan' }, status: 'succeeded', error: null } },
      middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(clearCartAfterOrder),
    });
    store.dispatch(addToCart(sampleProducts[0]));
    await store.dispatch(placeOrder());
    expect(store.getState().orders.status).toBe('succeeded');
    expect(store.getState().orders.history[0].items[0].quantity).toBe(1);
    expect(store.getState().cart.items).toEqual([]);
  });
});
