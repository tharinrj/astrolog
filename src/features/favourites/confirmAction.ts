// src/features/favourites/confirmAction.ts
// Lightweight native Alert confirmation helper (resolves immediately on web).

import {Alert, Platform} from 'react-native';

export interface ConfirmActionOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

/**
 * Prompts the user with a destructive confirmation Alert on iOS/Android,
 * or executes immediately on Web where RN Alert is unsupported.
 */
export function confirmDestructiveAction({
  title,
  message,
  confirmLabel = 'Remove',
  onConfirm,
}: ConfirmActionOptions): void {
  if (Platform.OS === 'web') {
    onConfirm();
    return;
  }

  Alert.alert(title, message, [
    {text: 'Cancel', style: 'cancel'},
    {text: confirmLabel, style: 'destructive', onPress: onConfirm},
  ]);
}

/**
 * Unfavourites immediately when no note or photo is attached, or asks
 * confirmation first so users do not accidentally discard field notes/photos.
 */
export function confirmUnfavouriteWithAttachments(
  hasAttachments: boolean,
  onConfirm: () => void,
): void {
  if (!hasAttachments) {
    onConfirm();
    return;
  }

  confirmDestructiveAction({
    title: 'Remove Saved Article?',
    message:
      'Removing this article from Saved will also delete your attached field note and photo.',
    confirmLabel: 'Remove',
    onConfirm,
  });
}
