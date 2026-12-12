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
export {FieldNoteSection} from './FieldNoteSection';
export type {FieldNoteSectionProps} from './FieldNoteSection';
export {PhotoAttachmentPicker} from './PhotoAttachmentPicker';
export type {PhotoAttachmentPickerProps} from './PhotoAttachmentPicker';
export {
  PHOTOS_FOLDER_NAME,
  ensurePhotosDirectory,
  resolvePhotoExtension,
  persistPickedPhoto,
  deleteStoredPhoto,
} from './photoStorageService';
export {requestMediaPermission} from './mediaPermissions';
export type {MediaSource, PermissionOutcome} from './mediaPermissions';
