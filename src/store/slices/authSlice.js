import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { jsonHttp } from '../../api/http';
import { normalizeEmail } from '../../utils/validators';

export const signup = createAsyncThunk(
  'auth/signup',
  async (payload, { rejectWithValue }) => {
    const email = normalizeEmail(payload.email);

    const existingRes = await jsonHttp.get('/users', { params: { email } });
    const existing = existingRes.data ?? [];
    if (existing.length > 0) return rejectWithValue('Email already registered');

    const created = await jsonHttp.post('/users', {
      name: payload.name.trim(),
      email,
      password: payload.password,
      image: payload.image || '',
    });

    return created.data;
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (payload, { rejectWithValue }) => {
    const email = normalizeEmail(payload.email);
    const res = await jsonHttp.get('/users', { params: { email } });
    const users = res.data ?? [];
    if (users.length === 0) return rejectWithValue('No account found for this email');

    const found = users.find((u) => u.password === payload.password);
    if (!found) return rejectWithValue('Incorrect password');
    return found;
  }
);

export const updateUser = createAsyncThunk(
  'auth/updateUser',
  async ({ id, patch }, { rejectWithValue }) => {
    if (patch.email) {
      const email = normalizeEmail(patch.email);
      const check = await jsonHttp.get('/users', { params: { email } });
      const rows = check.data ?? [];
      const other = rows.find((u) => String(u.id) !== String(id));
      if (other) return rejectWithValue('Email already used by another account');
      patch.email = email;
    }
    const res = await jsonHttp.patch(`/users/${id}`, patch);
    return res.data;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    loading: false,
    error: undefined,
    signupSuccess: false,
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.error = undefined;
    },
    clearAuthError(state) {
      state.error = undefined;
    },
    clearSignupSuccess(state) {
      state.signupSuccess = false;
    },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => { s.loading = true; s.error = undefined; });
    b.addCase(login.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; });
    b.addCase(login.rejected, (s, a) => { s.loading = false; s.error = String(a.payload ?? a.error.message); });

    b.addCase(signup.pending, (s) => { s.loading = true; s.error = undefined; s.signupSuccess = false; });
    b.addCase(signup.fulfilled, (s) => { s.loading = false; s.signupSuccess = true; });
    b.addCase(signup.rejected, (s, a) => { s.loading = false; s.error = String(a.payload ?? a.error.message); });

    b.addCase(updateUser.pending, (s) => { s.loading = true; s.error = undefined; });
    b.addCase(updateUser.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; });
    b.addCase(updateUser.rejected, (s, a) => { s.loading = false; s.error = String(a.payload ?? a.error.message); });
  },
});

export const { logout, clearAuthError, clearSignupSuccess } = authSlice.actions;
export default authSlice.reducer;
