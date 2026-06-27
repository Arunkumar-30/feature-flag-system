import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('sa_token')}`,
});

export const fetchOrganizations = createAsyncThunk('orgs/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await axios.get('/api/organizations', { headers: getHeaders() });
    return data.organizations;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch');
  }
});

export const createOrganization = createAsyncThunk('orgs/create', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await axios.post('/api/organizations', payload, { headers: getHeaders() });
    return data.organization;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create');
  }
});

const orgSlice = createSlice({
  name: 'organizations',
  initialState: { list: [], loading: false, error: null, successMsg: null },
  reducers: {
    clearMessages: (state) => { state.error = null; state.successMsg = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrganizations.pending, (state) => { state.loading = true; })
      .addCase(fetchOrganizations.fulfilled, (state, action) => {
        state.loading = false; state.list = action.payload;
      })
      .addCase(fetchOrganizations.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      })
      .addCase(createOrganization.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createOrganization.fulfilled, (state, action) => {
        state.loading = false;
        state.list.unshift(action.payload);
        state.successMsg = 'Organization created successfully!';
      })
      .addCase(createOrganization.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      });
  },
});

export const { clearMessages } = orgSlice.actions;
export default orgSlice.reducer;
