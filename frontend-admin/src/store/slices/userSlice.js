import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
});

export const fetchUsers = createAsyncThunk('users/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await axios.get('/api/users', { headers: getHeaders() });
    return data.users;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed');
  }
});

export const createUser = createAsyncThunk('users/create', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await axios.post('/api/users', payload, { headers: getHeaders() });
    return data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create user');
  }
});

const userSlice = createSlice({
  name: 'users',
  initialState: { list: [], loading: false, error: null, successMsg: null },
  reducers: {
    clearMessages: (state) => { state.error = null; state.successMsg = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.fulfilled, (state, action) => { state.list = action.payload; })
      .addCase(createUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createUser.fulfilled, (state, action) => {
        state.loading = false;
        state.list.unshift(action.payload);
        state.successMsg = 'End user created!';
      })
      .addCase(createUser.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      });
  },
});

export const { clearMessages } = userSlice.actions;
export default userSlice.reducer;
