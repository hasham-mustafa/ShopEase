import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../services/api.js';

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (query = {}, { rejectWithValue }) => {
    try {
      const params = {
        search: query.search || '',
        categoryId: query.categoryId || undefined,
        page: query.page || 1,
        limit: query.limit || 10,
        sortBy: query.sortBy || 'createdAt',
        order: query.order || 'DESC',
      };
      const { data } = await api.get('/products', { params });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Could not load products');
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
    currentPage: 1,
    totalPages: 0,
    totalProducts: 0,
  },
  reducers: {
    clearProductError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload.products || [];
        state.currentPage = action.payload.currentPage || 1;
        state.totalPages = action.payload.totalPages || 0;
        state.totalProducts = action.payload.totalProducts || 0;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Could not load products';
      });
  },
});

export const { clearProductError } = productSlice.actions;
export default productSlice.reducer;
