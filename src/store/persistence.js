const STORAGE_KEY = 'form-field-store-v1';

export function readPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object') return undefined;
    return {
      cart:
        value.cart && Array.isArray(value.cart.items) ? { items: value.cart.items } : undefined,
      preferences:
        value.preferences && typeof value.preferences === 'object' ? value.preferences : undefined,
      auth: value.auth && typeof value.auth === 'object'
        ? { user: value.auth.user || null, status: 'idle', error: null }
        : undefined,
      orders: Array.isArray(value.orders)
        ? { history: value.orders, status: 'idle', error: null, latestOrder: null }
        : undefined,
    };
  } catch (error) {
    console.error('Unable to restore saved storefront state.', error);
    return undefined;
  }
}

export const persistenceMiddleware = (storeAPI) => (next) => (action) => {
  const result = next(action);
  if (typeof localStorage !== 'undefined') {
    const { cart, preferences, auth, orders } = storeAPI.getState();
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cart,
          preferences,
          auth: { user: auth.user },
          orders: orders.history,
        }),
      );
    } catch (error) {
      console.error('Unable to save storefront state.', error);
    }
  }
  return result;
};

export const actionLoggerMiddleware = () => (next) => (action) => {
  if (import.meta.env.DEV) {
    console.info('[store action]', action.type, action);
  }
  return next(action);
};
