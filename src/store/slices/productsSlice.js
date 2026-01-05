import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchRemoteProducts, fetchCustomProducts } from '../../api/productsApi';

export const loadProducts = createAsyncThunk('products/load', async () => {
  const [remote, custom] = await Promise.all([fetchRemoteProducts(), fetchCustomProducts()]);
  return [...custom, ...remote];
});

const productsSlice = createSlice({
  name: 'products',
  initialState: { items: [], loading: false, error: undefined },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(loadProducts.pending, (s) => { s.loading = true; s.error = undefined; });
    b.addCase(loadProducts.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; });
    b.addCase(loadProducts.rejected, (s, a) => { s.loading = false; s.error = String(a.error.message); });
  },
});

export default productsSlice.reducer;
