import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
});

export const fetchFlags = createAsyncThunk('flags/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await axios.get('/api/feature-flags', { headers: getHeaders() });
    return data.flags;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch');
  }
});

export const createFlag = createAsyncThunk('flags/create', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await axios.post('/api/feature-flags', payload, { headers: getHeaders() });
    return data.flag;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create');
  }
});

export const updateFlag = createAsyncThunk('flags/update', async ({ id, ...payload }, { rejectWithValue }) => {
  try {
    const { data } = await axios.put(`/api/feature-flags/${id}`, payload, { headers: getHeaders() });
    return data.flag;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update');
  }
});

export const deleteFlag = createAsyncThunk('flags/delete', async (id, { rejectWithValue }) => {
  try {
    await axios.delete(`/api/feature-flags/${id}`, { headers: getHeaders() });
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete');
  }
});

const flagSlice = createSlice({
  name: 'flags',
  initialState: { list: [], loading: false, error: null, successMsg: null },
  reducers: {
    clearMessages: (state) => { state.error = null; state.successMsg = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFlags.pending, (state) => { state.loading = true; })
      .addCase(fetchFlags.fulfilled, (state, action) => {
        state.loading = false; state.list = action.payload;
      })
      .addCase(fetchFlags.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      })
      .addCase(createFlag.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createFlag.fulfilled, (state, action) => {
        state.loading = false;
        state.list.unshift(action.payload);
        state.successMsg = 'Feature flag created!';
      })
      .addCase(createFlag.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      })
      .addCase(updateFlag.fulfilled, (state, action) => {
        const idx = state.list.findIndex((f) => f.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
        state.successMsg = 'Flag updated!';
      })
      .addCase(updateFlag.rejected, (state, action) => { state.error = action.payload; })
      .addCase(deleteFlag.fulfilled, (state, action) => {
        state.list = state.list.filter((f) => f.id !== action.payload);
        state.successMsg = 'Flag deleted!';
      })
      .addCase(deleteFlag.rejected, (state, action) => { state.error = action.payload; });
  },
});

export const { clearMessages } = flagSlice.actions;
export default flagSlice.reducer;
