import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { User, NormalizedUsers } from '@/types';
import type { RootState } from '../index';
import { mockUsers, currentUserId } from '@/services/mockData';

interface AuthState {
  currentUserId: string | null;
  users: NormalizedUsers;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  currentUserId: null,
  users: {
    byId: {},
    allIds: [],
  },
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// Async thunk to simulate login
export const login = createAsyncThunk('auth/login', async (_, { rejectWithValue }) => {
  try {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      currentUserId,
      users: mockUsers,
    };
  } catch (error) {
    return rejectWithValue('Login failed');
  }
});

export const updateUserStatus = createAsyncThunk(
  'auth/updateUserStatus',
  async ({ userId, status }: { userId: string; status: string }) => {
    await new Promise((resolve) => setTimeout(resolve, 100));
    return { userId, status };
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.currentUserId = null;
      state.isAuthenticated = false;
    },
    setUserOnlineStatus: (state, action: PayloadAction<{ userId: string; isOnline: boolean }>) => {
      const { userId, isOnline } = action.payload;
      if (state.users.byId[userId]) {
        state.users.byId[userId].isOnline = isOnline;
        if (!isOnline) {
          state.users.byId[userId].lastSeen = new Date().toISOString();
        }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isAuthenticated = true;
        state.currentUserId = action.payload.currentUserId;
        // Normalize users
        state.users.byId = action.payload.users.reduce(
          (acc, user) => {
            acc[user.id] = user;
            return acc;
          },
          {} as Record<string, User>
        );
        state.users.allIds = action.payload.users.map((u) => u.id);
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(updateUserStatus.fulfilled, (state, action) => {
        const { userId, status } = action.payload;
        if (state.users.byId[userId]) {
          state.users.byId[userId].status = status;
        }
      });
  },
});

export const { logout, setUserOnlineStatus } = authSlice.actions;

// Selectors
export const selectCurrentUser = (state: RootState) => {
  const userId = state.auth.currentUserId;
  return userId ? state.auth.users.byId[userId] : null;
};

export const selectUserById = (state: RootState, userId: string) => state.auth.users.byId[userId];

export const selectAllUsers = (state: RootState) =>
  state.auth.users.allIds.map((id) => state.auth.users.byId[id]);

export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;

export const selectAuthLoading = (state: RootState) => state.auth.isLoading;

export default authSlice.reducer;
