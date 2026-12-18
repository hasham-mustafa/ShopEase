
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice.js';
import counterReducer from './counterSlice.js';
import productsReducer from './productSlice.js';
import cartReducer from './cartSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    counter: counterReducer,
    products: productsReducer,
    cart: cartReducer,
  },
});
