import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../services/api.js';

const readStoredUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    return user && typeof user === 'object' && user.id && user.name ? user : null;
  } catch {
    return null;
  }
};

const storedToken = localStorage.getItem('token');
const storedUser = storedToken ? readStoredUser() : null;

if (!storedToken || !storedUser) {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/register', userData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Registration failed');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', userData);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  'auth/fetchCurrentUser',
  async (_token, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/auth/me');
      return data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Your session could not be verified. Please log in again.');
    }
  }
);

const persistAuth = (state, payload) => {
  state.loading = false;
  state.checkingSession = false;
  state.error = null;
  state.user = payload.user;
  state.token = payload.token;
  localStorage.setItem('user', JSON.stringify(payload.user));
  localStorage.setItem('token', payload.token);
};

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: storedUser,
    token: storedUser ? storedToken : null,
    loading: false,
    checkingSession: Boolean(storedUser && storedToken),
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      state.checkingSession = false;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        persistAuth(state, action.payload);
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed';
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        persistAuth(state, action.payload);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.checkingSession = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        if (state.token !== action.meta.arg) return;
        state.checkingSession = false;
        state.user = action.payload;
        localStorage.setItem('user', JSON.stringify(action.payload));
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        if (state.token !== action.meta.arg) return;
        state.checkingSession = false;
        state.user = null;
        state.token = null;
        state.error = action.payload || 'Your session could not be verified. Please log in again.';
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
