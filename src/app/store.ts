// src/app/store.ts
import {
  combineReducers,
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from '@reduxjs/toolkit';
import {setStorageItem, STORAGE_KEYS} from './storage';
import themeReducer, {setThemeMode, toggleTheme} from '../theme/themeSlice';
import authReducer from '../features/auth/authSlice';
import {authApi} from '../features/auth/authApi';
import {spaceNewsApi} from '../features/articles/spaceNewsApi';

const rootReducer = combineReducers({
  theme: themeReducer,
  auth: authReducer,
  [authApi.reducerPath]: authApi.reducer,
  [spaceNewsApi.reducerPath]: spaceNewsApi.reducer,
  // Phase 4: favourites: favouritesReducer,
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
