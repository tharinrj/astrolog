// src/features/favourites/index.ts
export {default as FavouritesScreen} from './FavouritesScreen';
export {
  hydrateFavourites,
  toggleFavourite,
  addFavourite,
  removeFavourite,
  setNote,
  deleteNote,
  setPhoto,
  removePhoto,
  selectFavourites,
  selectFavouritesHydrated,
  selectFavouritesCount,
  selectFavouriteByArticleId,
  selectIsArticleFavourited,
} from './favouritesSlice';
export type {FavouriteItem, FavouritesState} from './favouritesSlice';
