# Form & Field

A Redux Toolkit e-commerce storefront built with React and Vite. Products are fetched from the Fake Store API; cart, preferences, demo session, and order history are saved in local storage.

## Run locally

```sh
npm install
npm run dev
```

Demo sign-in: `demo@formandfield.com` / `shop123`

The demo checkout creates a local order and does not request payment. Cart totals include an automatic 10% discount on subtotals of $100 or more, then 8% estimated tax.

## Redux and tests

The store uses `configureStore`, slices and `createAsyncThunk` for product loading, authentication, and order placement. Products are normalized with `createEntityAdapter`; product filtering and cart totals use memoized selectors. Custom middleware persists state and logs dispatched actions in development.

```sh
npm test
npm run build
```
