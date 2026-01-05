import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { jsonHttp } from '../../api/http';

export const syncCart = createAsyncThunk('cart/sync', async (userId) => {
  const res = await jsonHttp.get('/cart', { params: { userId } });
  return res.data ?? [];
});

export const addToCart = createAsyncThunk('cart/add', async ({ userId, product }) => {
  const res = await jsonHttp.get('/cart', { params: { userId } });
  const rows = res.data ?? [];
  const existing = rows.find((r) => String(r.product?.id) === String(product.id));

  if (existing) await jsonHttp.patch(`/cart/${existing.id}`, { qty: (existing.qty ?? 1) + 1 });
  else await jsonHttp.post('/cart', { userId, product, qty: 1 });

  const updated = await jsonHttp.get('/cart', { params: { userId } });
  return updated.data ?? [];
});

export const incrementQty = createAsyncThunk('cart/incrementQty', async ({ userId, cartRowId }) => {
  const rowRes = await jsonHttp.get(`/cart/${cartRowId}`);
  const row = rowRes.data;
  await jsonHttp.patch(`/cart/${cartRowId}`, { qty: Number(row.qty ?? 1) + 1 });
  const updated = await jsonHttp.get('/cart', { params: { userId } });
  return updated.data ?? [];
});

export const decrementQty = createAsyncThunk('cart/decrementQty', async ({ userId, cartRowId }) => {
  const rowRes = await jsonHttp.get(`/cart/${cartRowId}`);
  const row = rowRes.data;
  const next = Number(row.qty ?? 1) - 1;

  if (next <= 0) await jsonHttp.delete(`/cart/${cartRowId}`);
  else await jsonHttp.patch(`/cart/${cartRowId}`, { qty: next });

  const updated = await jsonHttp.get('/cart', { params: { userId } });
  return updated.data ?? [];
});

export const buyNow = createAsyncThunk('cart/buyNow', async ({ userId }) => {
  const res = await jsonHttp.get('/cart', { params: { userId } });
  const cart = res.data ?? [];
  const total = cart.reduce((sum, r) => sum + (Number(r.product?.price ?? 0) * Number(r.qty ?? 1)), 0);

  await jsonHttp.post('/orders', {
    userId,
    createdAt: new Date().toISOString(),
    items: cart,
    total,
    status: 'PLACED',
  });

  await Promise.all(cart.map((row) => jsonHttp.delete(`/cart/${row.id}`)));

  const updated = await jsonHttp.get('/cart', { params: { userId } });
  return updated.data ?? [];
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(syncCart.pending, (s) => { s.loading = true; });
    b.addCase(syncCart.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; });
    b.addCase(syncCart.rejected, (s) => { s.loading = false; });

    b.addCase(addToCart.fulfilled, (s, a) => { s.items = a.payload; });
    b.addCase(incrementQty.fulfilled, (s, a) => { s.items = a.payload; });
    b.addCase(decrementQty.fulfilled, (s, a) => { s.items = a.payload; });
    b.addCase(buyNow.fulfilled, (s, a) => { s.items = a.payload; });
  },
});

export default cartSlice.reducer;
