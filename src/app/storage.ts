// AsyncStorage helpers for non-sensitive local persistence
// (theme preference, favourites, notes/photo metadata).
// STRICT: Auth tokens MUST NEVER be stored here — use expo-secure-store instead.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  THEME_MODE: 'astrolog_theme_mode',
  FAVOURITES: 'astrolog_favourites',
} as const;

/**
 * Safely reads a string value from AsyncStorage.
 */
export async function getStorageItem(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Safely writes a string value to AsyncStorage.
 */
export async function setStorageItem(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    // Ignore persistence errors when storage is unavailable
  }
}

/**
 * Safely removes a key from AsyncStorage.
 */
export async function removeStorageItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors
  }
}

/**
 * Safely reads and parses JSON data from AsyncStorage.
 */
export async function getStorageJson<T>(key: string): Promise<T | null> {
  const raw = await getStorageItem(key);
  if (raw === null) {
    return null;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Safely serializes and writes JSON data to AsyncStorage.
 */
export async function setStorageJson<T>(key: string, value: T): Promise<void> {
  try {
    await setStorageItem(key, JSON.stringify(value));
  } catch {
    // Ignore serialization/storage errors
  }
}
