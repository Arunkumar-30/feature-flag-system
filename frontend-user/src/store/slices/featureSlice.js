import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const checkFeatureFlag = createAsyncThunk('feature/check', async (featureKey, { rejectWithValue }) => {
  try {
    const { data } = await axios.post('/api/feature-flags/check',
      { featureKey },
      { headers: { Authorization: `Bearer ${localStorage.getItem('user_token')}` } }
    );
    return { ...data, featureKey };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Check failed');
  }
});

const featureSlice = createSlice({
  name: 'feature',
  initialState: { result: null, history: [], loading: false, error: null },
  reducers: {
    clearResult: (state) => { state.result = null; state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkFeatureFlag.pending, (state) => { state.loading = true; state.error = null; state.result = null; })
      .addCase(checkFeatureFlag.fulfilled, (state, action) => {
        state.loading = false;
        state.result = action.payload;
        // Keep history (last 10)
        state.history = [
          { ...action.payload, checkedAt: new Date().toISOString() },
          ...state.history,
        ].slice(0, 10);
      })
      .addCase(checkFeatureFlag.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      });
  },
});

export const { clearResult } = featureSlice.actions;
export default featureSlice.reducer;
