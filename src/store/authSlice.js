import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export const login = createAsyncThunk('auth/login', async (credentials) => {
  await new Promise((resolve) => setTimeout(resolve, 450));
  if (
    credentials.email.trim().toLowerCase() !== 'demo@formandfield.com' ||
    credentials.password !== 'shop123'
  ) {
    throw new Error('Those details do not match our demo account.');
  }
  return { name: 'Alex Morgan', email: 'demo@formandfield.com' };
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, status: 'idle', error: null },
  reducers: {
    logout(state) {
      state.user = null;
      state.error = null;
      state.status = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message || 'Sign in failed.';
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
