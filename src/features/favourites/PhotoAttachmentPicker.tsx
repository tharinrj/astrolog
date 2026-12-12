// src/features/favourites/PhotoAttachmentPicker.tsx
// Camera & Gallery picker with permission handling (retryable + Open Settings),
// persistent document storage copy, preview, replace, and remove controls.

import React, {useState} from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {Feather} from '@expo/vector-icons';
import {
  requestMediaPermission,
  type MediaSource,
  type PermissionOutcome,
} from './mediaPermissions';
import {persistPickedPhoto} from './photoStorageService';
import {confirmDestructiveAction} from './confirmAction';
import {Button} from '../../components/Button';
import {IconButton} from '../../components/IconButton';
import {useTheme} from '../../theme/useTheme';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface PhotoAttachmentPickerProps {
  articleId: number;
  photoUri?: string;
  onPhotoSelected: (permanentUri: string) => void;
  onPhotoRemoved: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const PhotoAttachmentPicker: React.FC<PhotoAttachmentPickerProps> = ({
  articleId,
  photoUri,
  onPhotoSelected,
  onPhotoRemoved,
}) => {
  const {colors, spacing, radii, typography} = useTheme();

  const [isProcessing, setIsProcessing] = useState(false);
  const [permissionBanner, setPermissionBanner] = useState<
    Exclude<PermissionOutcome, {status: 'granted'}> | null
  >(null);
  const [pickerError, setPickerError] = useState<string | null>(null);
  const [failedPreviewUri, setFailedPreviewUri] = useState<string | null>(null);

  const handlePickFromSource = async (source: MediaSource): Promise<void> => {
    setPermissionBanner(null);
    setPickerError(null);

    try {
      const permission = await requestMediaPermission(source);
      if (permission.status !== 'granted') {
        setPermissionBanner(permission);
        return;
      }

      const pickerOptions: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      };

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(pickerOptions)
          : await ImagePicker.launchImageLibraryAsync(pickerOptions);

      if (result.canceled || !result.assets?.[0]?.uri) {
        return;
      }

      const asset = result.assets[0];
      setIsProcessing(true);

      const permanentUri = await persistPickedPhoto(
        asset.uri,
        articleId,
        asset.mimeType,
      );
      onPhotoSelected(permanentUri);
    } catch {
      setPickerError(
        source === 'camera'
          ? 'Could not capture or save the photo. Please try again.'
          : 'Could not select or save the photo. Please try again.',
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemovePress = (): void => {
    confirmDestructiveAction({
      title: 'Remove Photo',
      message: 'Are you sure you want to delete this attached photo?',
      confirmLabel: 'Remove',
      onConfirm: () => {
        setPickerError(null);
        onPhotoRemoved();
      },
    });
  };

  const handleOpenSettings = async (): Promise<void> => {
    await Linking.openSettings();
  };

  const hasValidPreview = Boolean(photoUri) && failedPreviewUri !== photoUri;

  return (
    <View>
      {/* Section sub-header */}
      <View style={[styles.subHeader, {marginBottom: spacing.sm}]}>
        <Feather name="camera" size={16} color={colors.accent} />
        <Text
          style={[
            styles.subHeaderTitle,
            {
              color: colors.textPrimary,
              fontSize: typography.fontSizes.sm,
              marginLeft: spacing.sm,
            },
          ]}>
          Field Photo
        </Text>
      </View>

      {/* Permission banner (retryable vs permanent denial) */}
      {permissionBanner && (
        <View
          testID="permission-banner"
          style={[
            styles.banner,
            {
              backgroundColor:
                permissionBanner.status === 'denied_permanent'
                  ? colors.errorBackground
                  : colors.warningBackground,
              borderColor:
                permissionBanner.status === 'denied_permanent'
                  ? colors.error
                  : colors.warning,
              borderRadius: radii.md,
              padding: spacing.md,
              marginBottom: spacing.md,
            },
          ]}>
          <View style={styles.bannerHeader}>
            <Feather
              name={permissionBanner.status === 'denied_permanent' ? 'slash' : 'alert-triangle'}
              size={18}
              color={
                permissionBanner.status === 'denied_permanent'
                  ? colors.error
                  : colors.warning
              }
            />
            <Text
              style={[
                styles.bannerTitle,
                {
                  color: colors.textPrimary,
                  fontSize: typography.fontSizes.sm,
                  marginLeft: spacing.sm,
                },
              ]}>
              {permissionBanner.title}
            </Text>
            <IconButton
              name="x"
              size={18}
              onPress={() => setPermissionBanner(null)}
              accessibilityLabel="Dismiss permission message"
            />
          </View>

          <Text
            style={[
              styles.bannerMessage,
              {
                color: colors.textSecondary,
                fontSize: typography.fontSizes.xs,
                marginBottom: spacing.md,
              },
            ]}>
            {permissionBanner.message}
          </Text>

          {permissionBanner.status === 'denied_retryable' ? (
            <Button
              testID="retry-permission-button"
              label="Retry Permission"
              icon="refresh-cw"
              variant="secondary"
              size="sm"
              fullWidth={false}
              onPress={() => {
                void handlePickFromSource(permissionBanner.source);
              }}
            />
          ) : (
            <Button
              testID="open-settings-button"
              label="Open Settings"
              icon="settings"
              variant="primary"
              size="sm"
              fullWidth={false}
              onPress={() => {
                void handleOpenSettings();
              }}
            />
          )}
        </View>
      )}

      {/* Generic picker/storage error */}
      {pickerError && (
        <View
          style={[
            styles.errorBox,
            {
              backgroundColor: colors.errorBackground,
              borderColor: colors.error,
              borderRadius: radii.md,
              padding: spacing.md,
              marginBottom: spacing.md,
            },
          ]}>
          <Feather name="alert-circle" size={16} color={colors.error} />
          <Text
            style={[
              styles.errorText,
              {color: colors.error, fontSize: typography.fontSizes.xs, marginLeft: spacing.sm},
            ]}>
            {pickerError}
          </Text>
        </View>
      )}

      {/* Processing indicator */}
      {isProcessing && (
        <View
          style={[
            styles.processingBox,
            {
              backgroundColor: colors.backgroundSunken,
              borderRadius: radii.md,
              padding: spacing.base,
              marginBottom: spacing.md,
            },
          ]}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text
            style={[
              styles.processingText,
              {
                color: colors.textSecondary,
                fontSize: typography.fontSizes.sm,
                marginLeft: spacing.sm,
              },
            ]}>
            Saving photo to AstroLog storage…
          </Text>
        </View>
      )}

      {/* Photo preview or empty placeholder */}
      {photoUri ? (
        <View style={styles.previewWrapper}>
          {hasValidPreview ? (
            <Image
              source={{uri: photoUri}}
              style={[
                styles.previewImage,
                {borderRadius: radii.md, borderColor: colors.cardBorder},
              ]}
              resizeMode="cover"
              onError={() => setFailedPreviewUri(photoUri)}
              accessibilityLabel="Attached field note photo"
            />
          ) : (
            <View
              style={[
                styles.previewImage,
                styles.previewFallback,
                {
                  backgroundColor: colors.backgroundSunken,
                  borderColor: colors.cardBorder,
                  borderRadius: radii.md,
                },
              ]}>
              <Feather name="image" size={32} color={colors.textDisabled} />
              <Text
                style={[
                  styles.fallbackText,
                  {
                    color: colors.textSecondary,
                    fontSize: typography.fontSizes.xs,
                    marginTop: spacing.xs,
                  },
                ]}>
                Saved photo could not be displayed
              </Text>
            </View>
          )}

          {/* Replace / Remove actions */}
          <View style={[styles.actionsRow, {marginTop: spacing.md, gap: spacing.sm}]}>
            <Button
              testID="replace-camera-button"
              label="Retake"
              icon="camera"
              variant="secondary"
              size="sm"
              fullWidth={false}
              disabled={isProcessing}
              onPress={() => {
                void handlePickFromSource('camera');
              }}
              style={styles.actionBtn}
            />
            <Button
              testID="replace-gallery-button"
              label="Replace"
              icon="image"
              variant="secondary"
              size="sm"
              fullWidth={false}
              disabled={isProcessing}
              onPress={() => {
                void handlePickFromSource('gallery');
              }}
              style={styles.actionBtn}
            />
            <Button
              testID="remove-photo-button"
              label="Remove"
              icon="trash-2"
              variant="danger"
              size="sm"
              fullWidth={false}
              disabled={isProcessing}
              onPress={handleRemovePress}
              style={styles.actionBtn}
            />
          </View>
        </View>
      ) : (
        <View style={[styles.actionsRow, {gap: spacing.sm}]}>
          <Button
            testID="pick-camera-button"
            label="Take Photo"
            icon="camera"
            variant="secondary"
            size="md"
            fullWidth={false}
            disabled={isProcessing}
            onPress={() => {
              void handlePickFromSource('camera');
            }}
            style={styles.pickBtn}
          />
          <Button
            testID="pick-gallery-button"
            label="Choose Photo"
            icon="image"
            variant="secondary"
            size="md"
            fullWidth={false}
            disabled={isProcessing}
            onPress={() => {
              void handlePickFromSource('gallery');
            }}
            style={styles.pickBtn}
          />
        </View>
      )}
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subHeaderTitle: {
    fontWeight: '600',
  },
  banner: {
    borderWidth: 1,
  },
  bannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerTitle: {
    flex: 1,
    fontWeight: '700',
  },
  bannerMessage: {
    lineHeight: 18,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  errorText: {
    flex: 1,
  },
  processingBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  processingText: {
    fontWeight: '500',
  },
  previewWrapper: {},
  previewImage: {
    width: '100%',
    height: 200,
    borderWidth: 1,
  },
  previewFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  actionBtn: {
    flexGrow: 1,
  },
  pickBtn: {
    flexGrow: 1,
    flexBasis: '46%',
  },
});
