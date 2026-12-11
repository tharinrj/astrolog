// src/features/auth/secureTokenService.ts
// STRICT: Auth tokens MUST ONLY be stored here (expo-secure-store / iOS Keychain / Android Keystore).
// Never store tokens in AsyncStorage, MMKV, or any plain-text store.
import {Platform} from 'react-native';
import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'astrolog_access_token';
const REFRESH_TOKEN_KEY = 'astrolog_refresh_token';

// expo-secure-store is native-only; on web keep tokens in memory rather than plain-text storage.
const webMemoryTokens = new Map<string, string>();

/**
 * Persist the access token securely.
 */
export async function saveAccessToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryTokens.set(ACCESS_TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
}

/**
 * Persist the refresh token securely.
 */
export async function saveRefreshToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryTokens.set(REFRESH_TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
}

/**
 * Read the stored access token. Returns null if not found.
 */
export async function getAccessToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return webMemoryTokens.get(ACCESS_TOKEN_KEY) ?? null;
  }
  return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
}

/**
 * Delete both the access and refresh tokens (logout / session expiry).
 */
export async function clearTokens(): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryTokens.delete(ACCESS_TOKEN_KEY);
    webMemoryTokens.delete(REFRESH_TOKEN_KEY);
    return;
  }
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
}
