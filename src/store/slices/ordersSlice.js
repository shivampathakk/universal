import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { jsonHttp } from '../../api/http';

export const syncOrders = createAsyncThunk('orders/sync', async (userId) => {
  const res = await jsonHttp.get('/orders', { params: { userId, _sort: 'createdAt', _order: 'desc' } });
  return res.data ?? [];
});

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(syncOrders.pending, (s) => { s.loading = true; });
    b.addCase(syncOrders.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; });
    b.addCase(syncOrders.rejected, (s) => { s.loading = false; });
  },
});

export default ordersSlice.reducer;
