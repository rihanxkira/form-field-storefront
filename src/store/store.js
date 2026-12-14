import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import cartReducer from './cartSlice';
import ordersReducer, { clearCartAfterOrder } from './ordersSlice';
import { actionLoggerMiddleware, persistenceMiddleware, readPersistedState } from './persistence';
import preferencesReducer from './preferencesSlice';
import productsReducer from './productsSlice';

const preloadedState =
  typeof localStorage === 'undefined' ? undefined : readPersistedState();

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    auth: authReducer,
    orders: ordersReducer,
    preferences: preferencesReducer,
  },
  preloadedState,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      persistenceMiddleware,
      actionLoggerMiddleware,
      clearCartAfterOrder,
    ),
});
