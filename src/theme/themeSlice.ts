import {createAsyncThunk, createSlice, type PayloadAction} from '@reduxjs/toolkit';
import {getStorageItem, STORAGE_KEYS} from '../app/storage';

export type ThemeMode = 'light' | 'dark';

export interface ThemeState {
  mode: ThemeMode;
  hydrated: boolean;
}

const initialState: ThemeState = {
  mode: 'light',
  hydrated: false,
};

/**
 * Loads the persisted Light/Dark mode preference from AsyncStorage on startup.
 */
export const hydrateTheme = createAsyncThunk<ThemeMode>('theme/hydrate', async () => {
  const stored = await getStorageItem(STORAGE_KEYS.THEME_MODE);
  return stored === 'dark' ? 'dark' : 'light';
});

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
    toggleTheme(state) {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateTheme.fulfilled, (state, action) => {
        state.mode = action.payload;
        state.hydrated = true;
      })
      .addCase(hydrateTheme.rejected, state => {
        state.hydrated = true;
      });
  },
});

export const {setThemeMode, toggleTheme} = themeSlice.actions;

// Typed structurally against {theme: ThemeState} to avoid circular imports with store.ts
export const selectThemeMode = (state: {theme: ThemeState}): ThemeMode =>
  state.theme.mode;

export const selectIsDarkMode = (state: {theme: ThemeState}): boolean =>
  state.theme.mode === 'dark';

export const selectThemeHydrated = (state: {theme: ThemeState}): boolean =>
  state.theme.hydrated;

export default themeSlice.reducer;
