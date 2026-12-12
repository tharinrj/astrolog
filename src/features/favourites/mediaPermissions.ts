// src/features/favourites/mediaPermissions.ts
// Unified camera & photo library permission requester with retryable vs
// permanently-denied outcomes.

import * as ImagePicker from 'expo-image-picker';

export type MediaSource = 'camera' | 'gallery';

export type PermissionOutcome =
  | {status: 'granted'}
  | {status: 'denied_retryable'; source: MediaSource; title: string; message: string}
  | {status: 'denied_permanent'; source: MediaSource; title: string; message: string};

const PERMISSION_COPY: Record<
  MediaSource,
  {
    retryTitle: string;
    retryMessage: string;
    permanentTitle: string;
    permanentMessage: string;
  }
> = {
  camera: {
    retryTitle: 'Camera Permission Needed',
    retryMessage:
      'AstroLog needs camera access so you can take photos for your space field notes. Tap Retry to grant permission.',
    permanentTitle: 'Camera Access Disabled',
    permanentMessage:
      'Camera permission was permanently denied. Open Settings to allow AstroLog to access your camera.',
  },
  gallery: {
    retryTitle: 'Photo Library Permission Needed',
    retryMessage:
      'AstroLog needs access to your photos so you can attach images to your space field notes. Tap Retry to grant permission.',
    permanentTitle: 'Photo Library Access Disabled',
    permanentMessage:
      'Photo library permission was permanently denied. Open Settings to allow AstroLog to choose photos.',
  },
};

/**
 * Requests camera or photo library permission and distinguishes between
 * retryable denials (`canAskAgain: true`) and permanent denials (`canAskAgain: false`).
 */
export async function requestMediaPermission(
  source: MediaSource,
): Promise<PermissionOutcome> {
  const response =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (response.granted) {
    return {status: 'granted'};
  }

  const copy = PERMISSION_COPY[source];
  if (response.canAskAgain) {
    return {
      status: 'denied_retryable',
      source,
      title: copy.retryTitle,
      message: copy.retryMessage,
    };
  }

  return {
    status: 'denied_permanent',
    source,
    title: copy.permanentTitle,
    message: copy.permanentMessage,
  };
}
