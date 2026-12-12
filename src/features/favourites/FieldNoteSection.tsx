// src/features/favourites/FieldNoteSection.tsx
// Personal Notes & Photos section rendered on ArticleDetailsScreen when favourited.

import React, {useState} from 'react';
import {StyleSheet, Text, TextInput, View} from 'react-native';
import {Feather} from '@expo/vector-icons';
import {useAppDispatch} from '../../app/hooks';
import {
  deleteNote,
  removePhoto,
  setNote,
  setPhoto,
  type FavouriteItem,
} from './favouritesSlice';
import {PhotoAttachmentPicker} from './PhotoAttachmentPicker';
import {confirmDestructiveAction} from './confirmAction';
import {Button} from '../../components/Button';
import {useTheme} from '../../theme/useTheme';

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_NOTE_LENGTH = 500;

// ─── Props ────────────────────────────────────────────────────────────────────

export interface FieldNoteSectionProps {
  favourite: FavouriteItem;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const FieldNoteSection: React.FC<FieldNoteSectionProps> = ({favourite}) => {
  const {colors, spacing, radii, typography} = useTheme();
  const dispatch = useAppDispatch();

  const articleId = favourite.article.id;
  const savedNote = favourite.note ?? '';

  const [isEditingNote, setIsEditingNote] = useState(false);
  const [draft, setDraft] = useState(savedNote);

  const handleStartEditing = (): void => {
    setDraft(savedNote);
    setIsEditingNote(true);
  };

  const handleCancelEditing = (): void => {
    setDraft(savedNote);
    setIsEditingNote(false);
  };

  const handleSaveNote = (): void => {
    const trimmed = draft.trim();
    if (trimmed.length === 0) {
      return;
    }
    dispatch(setNote({articleId, note: trimmed}));
    setDraft(trimmed);
    setIsEditingNote(false);
  };

  const handleDeleteNotePress = (): void => {
    confirmDestructiveAction({
      title: 'Delete Field Note',
      message: 'Remove your written note from this saved article?',
      confirmLabel: 'Delete',
      onConfirm: () => {
        dispatch(deleteNote(articleId));
        setDraft('');
        setIsEditingNote(false);
      },
    });
  };

  const trimmedDraft = draft.trim();
  const canSaveDraft = trimmedDraft.length > 0 && trimmedDraft !== savedNote;

  return (
    <View
      testID="field-note-section"
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.cardBorder,
          borderRadius: radii.lg,
          padding: spacing.base,
          marginTop: spacing.xl,
        },
      ]}>
      {/* Card Heading */}
      <View style={[styles.sectionHeader, {marginBottom: spacing.base}]}>
        <View style={[styles.iconBadge, {backgroundColor: colors.primaryLight, borderRadius: radii.sm}]}>
          <Feather name="edit-3" size={18} color={colors.primary} />
        </View>
        <View style={{marginLeft: spacing.md, flex: 1}}>
          <Text
            style={[
              styles.heading,
              {color: colors.textPrimary, fontSize: typography.fontSizes.md},
            ]}>
            Field Note
          </Text>
          <Text
            style={[
              styles.subheading,
              {color: colors.textSecondary, fontSize: typography.fontSizes.xs},
            ]}>
            Attach personal observations and photos
          </Text>
        </View>
      </View>

      {/* Text Note Sub-section */}
      <View>
        <View style={[styles.subHeader, {marginBottom: spacing.sm}]}>
          <Feather name="file-text" size={16} color={colors.primary} />
          <Text
            style={[
              styles.subHeaderTitle,
              {
                color: colors.textPrimary,
                fontSize: typography.fontSizes.sm,
                marginLeft: spacing.sm,
              },
            ]}>
            Observation Note
          </Text>
        </View>

        {isEditingNote ? (
          <View>
            <TextInput
              testID="field-note-input"
              value={draft}
              onChangeText={setDraft}
              placeholder="Write your space mission notes, launch observations, or key takeaways…"
              placeholderTextColor={colors.textTertiary}
              multiline
              maxLength={MAX_NOTE_LENGTH}
              textAlignVertical="top"
              autoFocus
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.inputBackground,
                  borderColor: colors.inputBorderFocused,
                  borderRadius: radii.md,
                  color: colors.textPrimary,
                  fontSize: typography.fontSizes.base,
                  padding: spacing.md,
                },
              ]}
              accessibilityLabel="Field note text input"
            />
            <Text
              style={[
                styles.charCounter,
                {
                  color: colors.textDisabled,
                  fontSize: typography.fontSizes.xs,
                  marginTop: spacing.xs,
                  marginBottom: spacing.md,
                },
              ]}>
              {draft.length} / {MAX_NOTE_LENGTH}
            </Text>

            <View style={[styles.noteActions, {gap: spacing.sm}]}>
              <Button
                testID="save-note-button"
                label={savedNote ? 'Update Note' : 'Save Note'}
                icon="check"
                variant="primary"
                size="sm"
                fullWidth={false}
                disabled={!canSaveDraft}
                onPress={handleSaveNote}
                style={styles.actionBtn}
              />
              <Button
                testID="cancel-note-button"
                label="Cancel"
                icon="x"
                variant="secondary"
                size="sm"
                fullWidth={false}
                onPress={handleCancelEditing}
                style={styles.actionBtn}
              />
            </View>
          </View>
        ) : savedNote ? (
          <View>
            <View
              style={[
                styles.noteBox,
                {
                  backgroundColor: colors.backgroundSunken,
                  borderColor: colors.cardBorder,
                  borderRadius: radii.md,
                  padding: spacing.md,
                  marginBottom: spacing.md,
                },
              ]}>
              <Text
                testID="saved-note-text"
                style={[
                  styles.noteText,
                  {color: colors.textPrimary, fontSize: typography.fontSizes.base},
                ]}>
                {savedNote}
              </Text>
            </View>

            <View style={[styles.noteActions, {gap: spacing.sm}]}>
              <Button
                testID="edit-note-button"
                label="Edit Note"
                icon="edit-2"
                variant="secondary"
                size="sm"
                fullWidth={false}
                onPress={handleStartEditing}
                style={styles.actionBtn}
              />
              <Button
                testID="delete-note-button"
                label="Delete Note"
                icon="trash-2"
                variant="danger"
                size="sm"
                fullWidth={false}
                onPress={handleDeleteNotePress}
                style={styles.actionBtn}
              />
            </View>
          </View>
        ) : (
          <Button
            testID="add-note-button"
            label="Add Field Note"
            icon="edit-2"
            variant="secondary"
            size="md"
            onPress={handleStartEditing}
          />
        )}
      </View>

      {/* Divider */}
      <View
        style={[
          styles.divider,
          {backgroundColor: colors.divider, marginVertical: spacing.base},
        ]}
      />

      {/* Photo Attachment Sub-section */}
      <PhotoAttachmentPicker
        articleId={articleId}
        photoUri={favourite.photoUri}
        onPhotoSelected={uri => {
          dispatch(setPhoto({articleId, photoUri: uri}));
        }}
        onPhotoRemoved={() => {
          dispatch(removePhoto(articleId));
        }}
      />
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    fontWeight: '700',
  },
  subheading: {
    marginTop: 2,
  },
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subHeaderTitle: {
    fontWeight: '600',
  },
  textInput: {
    minHeight: 110,
    borderWidth: 1.5,
    lineHeight: 22,
  },
  charCounter: {
    textAlign: 'right',
  },
  noteBox: {
    borderWidth: 1,
  },
  noteText: {
    lineHeight: 22,
  },
  noteActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  actionBtn: {
    flexGrow: 1,
  },
  divider: {
    height: 1,
  },
});
