// src/features/auth/AuthFeedbackBanner.tsx
// Cross-platform inline feedback banner for auth forms (works on Web, iOS, and Android).
import React from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Feather} from '@expo/vector-icons';
import {useTheme} from '../../theme/useTheme';

export interface AuthFeedbackBannerProps {
  variant: 'error' | 'success';
  message: string;
  actionLabel?: string;
  onActionPress?: () => void;
  testID?: string;
}

export const AuthFeedbackBanner: React.FC<AuthFeedbackBannerProps> = ({
  variant,
  message,
  actionLabel,
  onActionPress,
  testID,
}) => {
  const {colors, radii, spacing} = useTheme();
  const isError = variant === 'error';
  const accentColor = isError ? colors.error : colors.success;
  const backgroundColor = isError ? colors.errorBackground : colors.successBackground;

  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      style={[
        styles.container,
        {
          backgroundColor,
          borderColor: accentColor,
          borderRadius: radii.md,
          padding: spacing.md,
          marginBottom: spacing.base,
        },
      ]}>
      <Feather
        name={isError ? 'alert-circle' : 'check-circle'}
        size={18}
        color={accentColor}
        style={styles.icon}
      />
      <View style={styles.textColumn}>
        <Text style={[styles.message, {color: isError ? colors.error : colors.textPrimary}]}>
          {message}
        </Text>
        {actionLabel && onActionPress && (
          <TouchableOpacity
            onPress={onActionPress}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
            style={styles.actionButton}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}>
            <Text style={[styles.actionLabel, {color: colors.primary}]}>{actionLabel}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
  },
  icon: {
    marginRight: 10,
    marginTop: 1,
  },
  textColumn: {
    flex: 1,
  },
  message: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  actionButton: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
});
