// src/features/favourites/photoStorageService.ts
// Persists picked photos into the app's document directory (`astrolog_photos/`)
// using the current Expo SDK 58 expo-file-system Paths/Directory/File API
// so attachments survive OS cache eviction and app restarts.

import {Platform} from 'react-native';
import {Directory, File, Paths} from 'expo-file-system';

export const PHOTOS_FOLDER_NAME = 'astrolog_photos';

/**
 * Ensures the persistent `astrolog_photos` directory exists under `Paths.document`.
 */
export function ensurePhotosDirectory(): Directory {
  const photosDir = new Directory(Paths.document, PHOTOS_FOLDER_NAME);
  if (!photosDir.exists) {
    photosDir.create({idempotent: true, intermediates: true});
  }
  return photosDir;
}

/**
 * Derives a safe lowercase file extension from a source URI or MIME type.
 */
export function resolvePhotoExtension(sourceUri: string, mimeType?: string | null): string {
  const match = /\.([a-zA-Z0-9]+)(?:\?.*)?$/.exec(sourceUri);
  if (match?.[1]) {
    return `.${match[1].toLowerCase()}`;
  }
  switch (mimeType?.toLowerCase()) {
    case 'image/png':
      return '.png';
    case 'image/webp':
      return '.webp';
    case 'image/heic':
    case 'image/heif':
      return '.heic';
    case 'image/gif':
      return '.gif';
    default:
      return '.jpg';
  }
}

/**
 * Copies a temporary picked image URI into persistent document storage
 * (`{document}/astrolog_photos/`) and returns the permanent URI.
 */
export async function persistPickedPhoto(
  sourceUri: string,
  articleId: number,
  mimeType?: string | null,
): Promise<string> {
  if (!sourceUri) {
    throw new Error('No source photo URI provided.');
  }

  // expo-file-system is unavailable on web; data/blob URIs are returned as-is.
  if (Platform.OS === 'web') {
    return sourceUri;
  }

  const photosDir = ensurePhotosDirectory();
  const ext = resolvePhotoExtension(sourceUri, mimeType);
  const filename = `article_${articleId}_${Date.now()}${ext}`;

  const sourceFile = new File(sourceUri);
  const destinationFile = new File(photosDir, filename);

  await sourceFile.copy(destinationFile, {overwrite: true});
  return destinationFile.uri;
}

/**
 * Deletes a previously persisted photo from `astrolog_photos/`.
 * Safely ignores empty/external URIs or already-deleted files.
 */
export async function deleteStoredPhoto(photoUri?: string | null): Promise<void> {
  if (!photoUri || Platform.OS === 'web') {
    return;
  }

  // Guard against deleting URIs outside our app-managed photos directory
  if (!photoUri.includes(PHOTOS_FOLDER_NAME)) {
    return;
  }

  try {
    const file = new File(photoUri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore errors when the file has already been deleted from disk
  }
}
