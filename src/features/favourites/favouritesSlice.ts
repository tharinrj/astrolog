// src/features/favourites/favouritesSlice.ts
// Redux slice for saved articles, personal notes metadata, and attached photo URIs.
// Persisted to AsyncStorage via persistenceListener in store.ts and hydrated on startup.

import {createAsyncThunk, createSlice, type PayloadAction} from '@reduxjs/toolkit';
import {getStorageJson, STORAGE_KEYS} from '../../app/storage';
import type {Article} from '../articles/spaceNewsApi';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FavouriteItem {
  article: Article;
  note?: string;
  photoUri?: string;
  savedAt: string;
}

export interface FavouritesState {
  items: FavouriteItem[];
  hydrated: boolean;
}

const initialState: FavouritesState = {
  items: [],
  hydrated: false,
};

// ─── Validation helper for persisted data ─────────────────────────────────────

function isValidArticle(value: unknown): value is Article {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'number' &&
    typeof candidate.title === 'string' &&
    typeof candidate.url === 'string' &&
    typeof candidate.image_url === 'string' &&
    typeof candidate.news_site === 'string' &&
    typeof candidate.summary === 'string' &&
    typeof candidate.published_at === 'string'
  );
}

function isValidFavouriteItem(value: unknown): value is FavouriteItem {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    isValidArticle(candidate.article) &&
    typeof candidate.savedAt === 'string' &&
    (candidate.note === undefined || typeof candidate.note === 'string') &&
    (candidate.photoUri === undefined || typeof candidate.photoUri === 'string')
  );
}

// ─── Startup hydration thunk ──────────────────────────────────────────────────

/**
 * Loads saved favourites (including notes and photo URIs) from AsyncStorage on startup.
 */
export const hydrateFavourites = createAsyncThunk<FavouriteItem[]>(
  'favourites/hydrate',
  async () => {
    const stored = await getStorageJson<unknown>(STORAGE_KEYS.FAVOURITES);
    if (!Array.isArray(stored)) {
      return [];
    }
    return stored.filter(isValidFavouriteItem);
  },
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    /** Adds an article if not saved, or removes it if already favourited. */
    toggleFavourite(state, action: PayloadAction<Article>) {
      const existingIndex = state.items.findIndex(
        item => item.article.id === action.payload.id,
      );
      if (existingIndex >= 0) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.unshift({
          article: action.payload,
          savedAt: new Date().toISOString(),
        });
      }
    },

    /** Adds an article to favourites if it is not already saved. */
    addFavourite(state, action: PayloadAction<Article>) {
      const exists = state.items.some(item => item.article.id === action.payload.id);
      if (!exists) {
        state.items.unshift({
          article: action.payload,
          savedAt: new Date().toISOString(),
        });
      }
    },

    /** Removes a saved article by ID. */
    removeFavourite(state, action: PayloadAction<number>) {
      state.items = state.items.filter(item => item.article.id !== action.payload);
    },

    /** Attaches or updates a field note on a saved article. Empty strings remove the note. */
    setNote(state, action: PayloadAction<{articleId: number; note: string}>) {
      const target = state.items.find(
        item => item.article.id === action.payload.articleId,
      );
      if (!target) return;

      const trimmed = action.payload.note.trim();
      if (trimmed.length === 0) {
        delete target.note;
      } else {
        target.note = trimmed;
      }
    },

    /** Removes the field note from a saved article. */
    deleteNote(state, action: PayloadAction<number>) {
      const target = state.items.find(item => item.article.id === action.payload);
      if (!target) return;
      delete target.note;
    },

    /** Attaches or replaces the persisted photo URI on a saved article. */
    setPhoto(state, action: PayloadAction<{articleId: number; photoUri: string}>) {
      const target = state.items.find(
        item => item.article.id === action.payload.articleId,
      );
      if (!target) return;

      const trimmed = action.payload.photoUri.trim();
      if (trimmed.length === 0) {
        delete target.photoUri;
      } else {
        target.photoUri = trimmed;
      }
    },

    /** Removes the attached photo URI from a saved article. */
    removePhoto(state, action: PayloadAction<number>) {
      const target = state.items.find(item => item.article.id === action.payload);
      if (!target) return;
      delete target.photoUri;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.items = action.payload;
        state.hydrated = true;
      })
      .addCase(hydrateFavourites.rejected, state => {
        state.hydrated = true;
      });
  },
});

export const {
  toggleFavourite,
  addFavourite,
  removeFavourite,
  setNote,
  deleteNote,
  setPhoto,
  removePhoto,
} = favouritesSlice.actions;

// ─── Selectors (structurally typed to avoid circular imports with store.ts) ──

export const selectFavourites = (state: {favourites: FavouritesState}): FavouriteItem[] =>
  state.favourites.items;

export const selectFavouritesHydrated = (state: {favourites: FavouritesState}): boolean =>
  state.favourites.hydrated;

export const selectFavouritesCount = (state: {favourites: FavouritesState}): number =>
  state.favourites.items.length;

export const selectFavouriteByArticleId = (
  state: {favourites: FavouritesState},
  articleId: number,
): FavouriteItem | undefined =>
  state.favourites.items.find(item => item.article.id === articleId);

export const selectIsArticleFavourited = (
  state: {favourites: FavouritesState},
  articleId: number,
): boolean => state.favourites.items.some(item => item.article.id === articleId);

export default favouritesSlice.reducer;
