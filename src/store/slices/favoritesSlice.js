import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { jsonHttp } from '../../api/http';

export const syncFavorites = createAsyncThunk('favorites/sync', async (userId) => {
  const res = await jsonHttp.get('/favorites', { params: { userId } });
  return res.data ?? [];
});

export const toggleFavorite = createAsyncThunk(
  'favorites/toggle',
  async ({ userId, product }) => {
    const res = await jsonHttp.get('/favorites', { params: { userId } });
    const rows = res.data ?? [];
    const existing = rows.find((r) => String(r.product?.id) === String(product.id));

    if (existing) await jsonHttp.delete(`/favorites/${existing.id}`);
    else await jsonHttp.post('/favorites', { userId, product });

    const updated = await jsonHttp.get('/favorites', { params: { userId } });
    return updated.data ?? [];
  }
);

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(syncFavorites.pending, (s) => { s.loading = true; });
    b.addCase(syncFavorites.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; });
    b.addCase(syncFavorites.rejected, (s) => { s.loading = false; });
    b.addCase(toggleFavorite.fulfilled, (s, a) => { s.items = a.payload; });
  },
});

export default favoritesSlice.reducer;
