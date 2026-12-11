// src/features/auth/authSlice.ts
// Redux slice for authentication state.
import {createAsyncThunk, createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {MeUser} from './authApi';
import {getAccessToken, saveAccessToken, saveRefreshToken, clearTokens} from './secureTokenService';

export interface AuthState {
  /** Logged-in user profile (populated from /auth/login or /auth/me hydration) */
  user: MeUser | null;
  /** Raw access token stored in memory only — never written to AsyncStorage */
  accessToken: string | null;
  /** True while the startup SecureStore + /auth/me check is in progress */
  isHydrating: boolean;
  /** True once startup hydration has completed (success or failure) */
  hydrated: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isHydrating: true,
  hydrated: false,
};

/**
 * On app startup:
 * 1. Read the stored token from SecureStore.
 * 2. If present, return it so the calling saga/thunk can call /auth/me.
 * 3. If absent or SecureStore throws, return null.
 */
export const readStoredToken = createAsyncThunk<string | null>(
  'auth/readStoredToken',
  async () => {
    return getAccessToken();
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /** Called after a successful /auth/login: store user + tokens in state/SecureStore. */
    setCredentials(
      state,
      action: PayloadAction<{user: MeUser; accessToken: string; refreshToken: string}>,
    ) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
    },

    /** Called after /auth/me resolves during hydration. */
    setHydratedUser(state, action: PayloadAction<MeUser>) {
      state.user = action.payload;
      state.hydrated = true;
      state.isHydrating = false;
    },

    /** Called when hydration fails (token expired / no token) — go to Auth stack. */
    setHydrationFailed(state) {
      state.user = null;
      state.accessToken = null;
      state.hydrated = true;
      state.isHydrating = false;
    },

    /** Logout: wipe in-memory state; SecureStore cleanup is done imperatively. */
    logout(state) {
      state.user = null;
      state.accessToken = null;
    },
  },
  extraReducers: builder => {
    builder.addCase(readStoredToken.fulfilled, (state, action) => {
      state.accessToken = action.payload;
      if (action.payload === null) {
        state.isHydrating = false;
        state.hydrated = true;
      }
      // Otherwise isHydrating stays true — RootNavigator awaits /auth/me next
    });
    builder.addCase(readStoredToken.rejected, state => {
      state.isHydrating = false;
      state.hydrated = true;
    });
  },
});

export const {setCredentials, setHydratedUser, setHydrationFailed, logout} = authSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectCurrentUser = (state: {auth: AuthState}): MeUser | null => state.auth.user;
export const selectAccessToken = (state: {auth: AuthState}): string | null =>
  state.auth.accessToken;
export const selectIsAuthenticated = (state: {auth: AuthState}): boolean =>
  state.auth.user !== null && state.auth.accessToken !== null;
export const selectIsHydrating = (state: {auth: AuthState}): boolean => state.auth.isHydrating;
export const selectAuthHydrated = (state: {auth: AuthState}): boolean => state.auth.hydrated;

export default authSlice.reducer;

// ─── Async action creator: persist tokens and dispatch setCredentials ─────────

/** Dispatched after a successful login to both persist tokens and update state. */
export const loginSuccess =
  (payload: {user: MeUser; accessToken: string; refreshToken: string}) =>
  async (dispatch: (action: ReturnType<typeof setCredentials>) => void): Promise<void> => {
    await saveAccessToken(payload.accessToken);
    await saveRefreshToken(payload.refreshToken);
    dispatch(setCredentials(payload));
  };

/** Dispatched on logout to wipe SecureStore and reset state. */
export const logoutAndClear =
  () =>
  async (dispatch: (action: ReturnType<typeof logout>) => void): Promise<void> => {
    await clearTokens();
    dispatch(logout());
  };
