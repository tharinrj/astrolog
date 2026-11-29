// src/features/auth/index.ts
export {authApi, useLoginMutation, useGetMeQuery, useRegisterMutation} from './authApi';
export type {AuthUser, MeUser, LoginRequest, RegisterRequest, RegisterResponse} from './authApi';
export {
  setCredentials,
  setHydratedUser,
  setHydrationFailed,
  logout,
  loginSuccess,
  logoutAndClear,
  readStoredToken,
  selectCurrentUser,
  selectAccessToken,
  selectIsAuthenticated,
  selectIsHydrating,
  selectAuthHydrated,
} from './authSlice';
export type {AuthState} from './authSlice';
export {loginSchema, registerSchema} from './schemas';
export type {LoginFormValues, RegisterFormValues} from './schemas';
export {
  saveAccessToken,
  saveRefreshToken,
  getAccessToken,
  clearTokens,
} from './secureTokenService';
