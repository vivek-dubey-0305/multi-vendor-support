import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { authApi } from '../services/endpoints';
import { AuthUser, UserRole } from '../types';
import { clearTokens, getTokens } from '../utils/storage';

interface AuthState {
  user: AuthUser | null;
  selectedRole: UserRole;
  isHydrated: boolean;
  isAuthenticated: boolean;
  selectedLocation: string;
  userBookingDot: boolean;
  vendorBookingDot: boolean;
  vendorReviewDot: boolean;
  lastUserStatuses: Record<string, string>;
  lastSeenReviewCount: number | null;
}

const initialState: AuthState = {
  user: null,
  selectedRole: 'USER',
  isHydrated: false,
  isAuthenticated: false,
  selectedLocation: 'Bhopal',
  userBookingDot: false,
  vendorBookingDot: false,
  vendorReviewDot: false,
  lastUserStatuses: {},
  lastSeenReviewCount: null,
};

export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  const tokens = await getTokens();
  if (!tokens?.accessToken) return null;
  try {
    const user = await authApi.me();
    return user;
  } catch {
    await clearTokens();
    return null;
  }
});

export const performLogout = createAsyncThunk('auth/logout', async () => {
  const tokens = await getTokens();
  await authApi.logout(tokens?.refreshToken).catch(() => undefined);
  await clearTokens();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSelectedRole(state, action: PayloadAction<UserRole>) {
      state.selectedRole = action.payload;
    },
    setAuthUser(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isHydrated = true;
    },
    setLocation(state, action: PayloadAction<string>) {
      state.selectedLocation = action.payload;
    },
    forceLogout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.isHydrated = true;
      state.userBookingDot = false;
      state.vendorBookingDot = false;
      state.vendorReviewDot = false;
      state.lastUserStatuses = {};
      state.lastSeenReviewCount = null;
    },
    syncUserBookingStatuses(state, action: PayloadAction<Array<{ _id: string; status: string }>>) {
      const nextMap: Record<string, string> = {};
      let changed = false;
      const hadPrev = Object.keys(state.lastUserStatuses).length > 0;
      for (const b of action.payload) {
        nextMap[b._id] = b.status;
        if (hadPrev && state.lastUserStatuses[b._id] && state.lastUserStatuses[b._id] !== b.status) {
          changed = true;
        }
      }
      state.lastUserStatuses = nextMap;
      if (changed) state.userBookingDot = true;
    },
    setVendorDots(
      state,
      action: PayloadAction<{ hasPendingBookings?: boolean; totalReviews?: number }>,
    ) {
      if (action.payload.hasPendingBookings !== undefined) {
        state.vendorBookingDot = action.payload.hasPendingBookings;
      }
      if (action.payload.totalReviews !== undefined) {
        if (
          state.lastSeenReviewCount !== null &&
          action.payload.totalReviews > state.lastSeenReviewCount
        ) {
          state.vendorReviewDot = true;
        } else if (state.lastSeenReviewCount === null) {
          state.lastSeenReviewCount = action.payload.totalReviews;
        }
      }
    },
    clearUserBookingDot(state) {
      state.userBookingDot = false;
    },
    clearVendorBookingDot(state) {
      state.vendorBookingDot = false;
    },
    clearVendorReviewDot(state, action: PayloadAction<number | undefined>) {
      state.vendorReviewDot = false;
      if (action.payload !== undefined) {
        state.lastSeenReviewCount = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
        state.isHydrated = true;
      })
      .addCase(hydrateAuth.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isHydrated = true;
      })
      .addCase(performLogout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

export const {
  setSelectedRole,
  setAuthUser,
  setLocation,
  forceLogout,
  syncUserBookingStatuses,
  setVendorDots,
  clearUserBookingDot,
  clearVendorBookingDot,
  clearVendorReviewDot,
} = authSlice.actions;
export default authSlice.reducer;
