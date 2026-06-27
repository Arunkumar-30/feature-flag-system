import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import featureReducer from './slices/featureSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    feature: featureReducer,
  },
});
