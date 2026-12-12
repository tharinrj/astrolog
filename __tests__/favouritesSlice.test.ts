import AsyncStorage from '@react-native-async-storage/async-storage';
import {configureStore} from '@reduxjs/toolkit';
import {STORAGE_KEYS} from '../src/app/storage';
import favouritesReducer, {
  addFavourite,
  deleteNote,
  hydrateFavourites,
  removeFavourite,
  removePhoto,
  selectFavouriteByArticleId,
  selectFavourites,
  selectFavouritesCount,
  selectIsArticleFavourited,
  setNote,
  setPhoto,
  toggleFavourite,
  type FavouritesState,
} from '../src/features/favourites/favouritesSlice';
import type {Article} from '../src/features/articles/spaceNewsApi';

const SAMPLE_ARTICLE: Article = {
  id: 101,
  title: 'Artemis Mission Completes Lunar Flyby',
  url: 'https://spacenews.com/artemis-flyby',
  image_url: 'https://spacenews.com/images/artemis.jpg',
  news_site: 'SpaceNews',
  summary: 'Spacecraft performed a close flyby burn before heading home.',
  published_at: '2026-11-28T12:00:00Z',
};

const SECOND_ARTICLE: Article = {
  id: 202,
  title: 'James Webb Captures Exoplanet Atmosphere',
  url: 'https://nasa.gov/jwst-exoplanet',
  image_url: 'https://nasa.gov/jwst.jpg',
  news_site: 'NASA',
  summary: 'Infrared spectra reveal carbon dioxide signatures.',
  published_at: '2026-11-29T08:00:00Z',
};

describe('favouritesSlice', () => {
  const emptyState: FavouritesState = {items: [], hydrated: false};

  it('toggles articles on and off cleanly', () => {
    const addedFirst = favouritesReducer(emptyState, toggleFavourite(SAMPLE_ARTICLE));
    expect(addedFirst.items).toHaveLength(1);
    expect(addedFirst.items[0]?.article.id).toBe(SAMPLE_ARTICLE.id);

    const addedSecond = favouritesReducer(addedFirst, toggleFavourite(SECOND_ARTICLE));
    expect(addedSecond.items).toHaveLength(2);
    // Most recently saved appears first
    expect(addedSecond.items[0]?.article.id).toBe(SECOND_ARTICLE.id);

    const removedFirst = favouritesReducer(addedSecond, toggleFavourite(SAMPLE_ARTICLE));
    expect(removedFirst.items).toHaveLength(1);
    expect(removedFirst.items[0]?.article.id).toBe(SECOND_ARTICLE.id);
  });

  it('does not duplicate or wipe existing note/photo when addFavourite is dispatched twice', () => {
    let state = favouritesReducer(emptyState, addFavourite(SAMPLE_ARTICLE));
    state = favouritesReducer(
      state,
      setNote({articleId: SAMPLE_ARTICLE.id, note: 'Keep this observation'}),
    );
    state = favouritesReducer(state, addFavourite(SAMPLE_ARTICLE));

    expect(state.items).toHaveLength(1);
    expect(state.items[0]?.note).toBe('Keep this observation');

    state = favouritesReducer(state, removeFavourite(SAMPLE_ARTICLE.id));
    expect(state.items).toHaveLength(0);
  });

  it('adds, edits, trims, and deletes field notes independently', () => {
    let state = favouritesReducer(emptyState, toggleFavourite(SAMPLE_ARTICLE));
    state = favouritesReducer(
      state,
      setPhoto({
        articleId: SAMPLE_ARTICLE.id,
        photoUri: 'file:///mock/documents/astrolog_photos/a.jpg',
      }),
    );

    // Add note (whitespace trimmed)
    state = favouritesReducer(
      state,
      setNote({articleId: SAMPLE_ARTICLE.id, note: '  Initial burn telemetry  '}),
    );
    expect(state.items[0]?.note).toBe('Initial burn telemetry');

    // Edit existing note
    state = favouritesReducer(
      state,
      setNote({articleId: SAMPLE_ARTICLE.id, note: 'Updated telemetry reading'}),
    );
    expect(state.items[0]?.note).toBe('Updated telemetry reading');

    // Empty / whitespace string removes note
    state = favouritesReducer(
      state,
      setNote({articleId: SAMPLE_ARTICLE.id, note: '   '}),
    );
    expect(state.items[0]?.note).toBeUndefined();

    // Add back then delete via deleteNote without affecting photo
    state = favouritesReducer(
      state,
      setNote({articleId: SAMPLE_ARTICLE.id, note: 'Second note'}),
    );
    state = favouritesReducer(state, deleteNote(SAMPLE_ARTICLE.id));
    expect(state.items[0]?.note).toBeUndefined();
    expect(state.items[0]?.photoUri).toBe('file:///mock/documents/astrolog_photos/a.jpg');
  });

  it('attaches, replaces, and removes photos independently of written notes', () => {
    let state = favouritesReducer(emptyState, toggleFavourite(SAMPLE_ARTICLE));
    state = favouritesReducer(
      state,
      setNote({articleId: SAMPLE_ARTICLE.id, note: 'Mission summary note'}),
    );

    // Attach photo
    state = favouritesReducer(
      state,
      setPhoto({
        articleId: SAMPLE_ARTICLE.id,
        photoUri: 'file:///mock/documents/astrolog_photos/photo_1.jpg',
      }),
    );
    expect(state.items[0]?.photoUri).toBe(
      'file:///mock/documents/astrolog_photos/photo_1.jpg',
    );

    // Replace photo
    state = favouritesReducer(
      state,
      setPhoto({
        articleId: SAMPLE_ARTICLE.id,
        photoUri: 'file:///mock/documents/astrolog_photos/photo_2.jpg',
      }),
    );
    expect(state.items[0]?.photoUri).toBe(
      'file:///mock/documents/astrolog_photos/photo_2.jpg',
    );

    // Remove photo — written note must remain untouched
    state = favouritesReducer(state, removePhoto(SAMPLE_ARTICLE.id));
    expect(state.items[0]?.photoUri).toBeUndefined();
    expect(state.items[0]?.note).toBe('Mission summary note');
  });

  it('ignores note and photo mutations for unsaved article IDs', () => {
    const afterNote = favouritesReducer(
      emptyState,
      setNote({articleId: 999, note: 'Orphan note'}),
    );
    const afterPhoto = favouritesReducer(
      afterNote,
      setPhoto({articleId: 999, photoUri: 'file:///orphan.jpg'}),
    );

    expect(afterPhoto.items).toHaveLength(0);
  });

  it('hydrates saved items and exposes accurate selectors', () => {
    const saved = [
      {
        article: SAMPLE_ARTICLE,
        note: 'Restored note',
        photoUri: 'file:///mock/documents/astrolog_photos/restored.jpg',
        savedAt: '2026-11-28T12:00:00Z',
      },
    ];

    const hydratedState = favouritesReducer(
      emptyState,
      hydrateFavourites.fulfilled(saved, 'req-1', undefined),
    );
    expect(hydratedState.hydrated).toBe(true);

    const rootSlice = {favourites: hydratedState};
    expect(selectFavourites(rootSlice)).toHaveLength(1);
    expect(selectFavouritesCount(rootSlice)).toBe(1);
    expect(selectIsArticleFavourited(rootSlice, SAMPLE_ARTICLE.id)).toBe(true);
    expect(selectIsArticleFavourited(rootSlice, 999)).toBe(false);
    expect(selectFavouriteByArticleId(rootSlice, SAMPLE_ARTICLE.id)?.note).toBe(
      'Restored note',
    );
  });
});

describe('favourites startup hydration', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('restores saved articles, notes, and permanent photo URIs and filters invalid items', async () => {
    const saved = {
      article: SAMPLE_ARTICLE,
      note: 'Persisted observation',
      photoUri: 'file:///mock/documents/astrolog_photos/restored.jpg',
      savedAt: '2026-11-28T12:00:00Z',
    };
    await AsyncStorage.setItem(STORAGE_KEYS.FAVOURITES, JSON.stringify([
      saved,
      null,
      {article: {id: 999}, savedAt: '2026-11-28T12:00:00Z'},
      {...saved, note: 123},
      {...saved, photoUri: false},
    ]));
    const testStore = configureStore({reducer: {favourites: favouritesReducer}});

    await testStore.dispatch(hydrateFavourites());

    expect(AsyncStorage.getItem).toHaveBeenCalledWith(STORAGE_KEYS.FAVOURITES);
    expect(testStore.getState().favourites).toEqual({items: [saved], hydrated: true});
  });

  it.each([null, '{invalid-json', '{"items": []}'])(
    'finishes startup with an empty list when storage contains %s',
    async raw => {
      if (raw !== null) {
        await AsyncStorage.setItem(STORAGE_KEYS.FAVOURITES, raw);
      }
      const testStore = configureStore({reducer: {favourites: favouritesReducer}});

      await testStore.dispatch(hydrateFavourites());

      expect(testStore.getState().favourites).toEqual({items: [], hydrated: true});
    },
  );
});
