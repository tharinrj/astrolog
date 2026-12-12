// src/app/store.ts
import {
  combineReducers,
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';
import {setStorageItem, setStorageJson, STORAGE_KEYS} from './storage';
import themeReducer, {setThemeMode, toggleTheme} from '../theme/themeSlice';
import authReducer from '../features/auth/authSlice';
import {authApi} from '../features/auth/authApi';
import {spaceNewsApi} from '../features/articles/spaceNewsApi';
import favouritesReducer, {
  toggleFavourite,
  addFavourite,
  removeFavourite,
  setNote,
  deleteNote,
  setPhoto,
  removePhoto,
} from '../features/favourites/favouritesSlice';
import {deleteStoredPhoto} from '../features/favourites/photoStorageService';

const rootReducer = combineReducers({
  theme: themeReducer,
  auth: authReducer,
  favourites: favouritesReducer,
  [authApi.reducerPath]: authApi.reducer,
  [spaceNewsApi.reducerPath]: spaceNewsApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

const persistenceListener = createListenerMiddleware<RootState>();

persistenceListener.startListening({
  matcher: isAnyOf(setThemeMode, toggleTheme),
  effect: async (_action, listenerApi) => {
    const mode = listenerApi.getState().theme.mode;
    await setStorageItem(STORAGE_KEYS.THEME_MODE, mode);
  },
});

persistenceListener.startListening({
  matcher: isAnyOf(
    toggleFavourite,
    addFavourite,
    removeFavourite,
    setNote,
    deleteNote,
    setPhoto,
    removePhoto,
  ),
  effect: async (_action, listenerApi) => {
    // Capture both snapshots synchronously before any await
    const prevItems = listenerApi.getOriginalState().favourites.items;
    const nextItems = listenerApi.getState().favourites.items;

    const nextPhotoUris = new Set(
      nextItems
        .map(item => item.photoUri)
        .filter((uri): uri is string => typeof uri === 'string' && uri.length > 0),
    );
    const removedPhotoUris = prevItems
      .map(item => item.photoUri)
      .filter(
        (uri): uri is string =>
          typeof uri === 'string' && uri.length > 0 && !nextPhotoUris.has(uri),
      );

    await setStorageJson(STORAGE_KEYS.FAVOURITES, nextItems);

    for (const uri of removedPhotoUris) {
      await deleteStoredPhoto(uri);
    }
  },
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    })
      .prepend(persistenceListener.middleware)
      .concat(authApi.middleware)
      .concat(spaceNewsApi.middleware),
});

export type AppDispatch = typeof store.dispatch;
