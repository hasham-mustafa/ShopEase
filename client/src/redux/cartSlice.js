import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../services/api.js';

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

const fetchCartItems = async () => {
  const { data } = await api.get('/cart');
  return data.items || [];
};

export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchCartItems();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not load your cart'));
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ productId, quantity = 1 }, { rejectWithValue }) => {
    try {
      await api.post('/cart', { productId, quantity });
      return await fetchCartItems();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not add this product to your cart'));
    }
  }
);

export const updateCartQuantity = createAsyncThunk(
  'cart/updateQuantity',
  async ({ id, quantity }, { rejectWithValue }) => {
    try {
      await api.put(`/cart/${id}`, { quantity });
      return await fetchCartItems();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not update cart quantity'));
    }
  }
);

export const removeCartItem = createAsyncThunk(
  'cart/removeItem',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/cart/${id}`);
      return await fetchCartItems();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not remove this item'));
    }
  }
);

export const checkoutCart = createAsyncThunk(
  'cart/checkout',
  async (checkoutDetails, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/orders/checkout', checkoutDetails);
      return data.order;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Checkout failed'));
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    status: 'idle',
    mutationStatus: 'idle',
    checkoutStatus: 'idle',
    error: null,
  },
  reducers: {
    clearCartState: (state) => {
      state.items = [];
      state.status = 'idle';
      state.mutationStatus = 'idle';
      state.checkoutStatus = 'idle';
      state.error = null;
    },
    clearCartError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Could not load your cart';
      })
      .addCase(addToCart.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded';
        state.items = action.payload;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = action.payload || 'Could not add this product to your cart';
      })
      .addCase(updateCartQuantity.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(updateCartQuantity.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded';
        state.items = action.payload;
      })
      .addCase(updateCartQuantity.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = action.payload || 'Could not update cart quantity';
      })
      .addCase(removeCartItem.pending, (state) => {
        state.mutationStatus = 'loading';
        state.error = null;
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded';
        state.items = action.payload;
      })
      .addCase(removeCartItem.rejected, (state, action) => {
        state.mutationStatus = 'failed';
        state.error = action.payload || 'Could not remove this item';
      })
      .addCase(checkoutCart.pending, (state) => {
        state.checkoutStatus = 'loading';
        state.error = null;
      })
      .addCase(checkoutCart.fulfilled, (state) => {
        state.checkoutStatus = 'succeeded';
        state.items = [];
      })
      .addCase(checkoutCart.rejected, (state, action) => {
        state.checkoutStatus = 'failed';
        state.error = action.payload || 'Checkout failed';
      });
  },
});

export const { clearCartError, clearCartState } = cartSlice.actions;
export default cartSlice.reducer;
