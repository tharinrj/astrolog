// src/components/Button.tsx
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {Feather} from '@expo/vector-icons';
import type {FeatherIconName} from './IconButton';
import {useTheme} from '../theme/useTheme';
import {MIN_TOUCH_TARGET, palette} from '../theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: FeatherIconName;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const SIZE_MAP: Record<
  ButtonSize,
  {height: number; paddingHorizontal: number; fontSize: number; iconSize: number}
> = {
  sm: {height: MIN_TOUCH_TARGET, paddingHorizontal: 16, fontSize: 13, iconSize: 16},
  md: {height: MIN_TOUCH_TARGET, paddingHorizontal: 20, fontSize: 15, iconSize: 18},
  lg: {height: 56, paddingHorizontal: 24, fontSize: 17, iconSize: 20},
};

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  disabled = false,
  loading = false,
  fullWidth = true,
  style,
  testID,
}) => {
  const {colors, radii, spacing} = useTheme();
  const sizeStyle = SIZE_MAP[size];
  const isDisabled = disabled || loading;

  const bgColor = (() => {
    if (isDisabled) {
      return colors.buttonDisabled;
    }
    switch (variant) {
      case 'primary':
        return colors.buttonPrimary;
      case 'secondary':
        return colors.buttonSecondary;
      case 'danger':
        return colors.error;
      case 'ghost':
        return 'transparent';
    }
  })();

  const textColor = (() => {
    if (isDisabled) {
      return colors.textDisabled;
    }
    switch (variant) {
      case 'primary':
        return colors.buttonPrimaryText;
      case 'secondary':
        return colors.buttonSecondaryText;
      case 'danger':
        return palette.white;
      case 'ghost':
        return colors.primary;
    }
  })();

  const borderColor =
    variant === 'secondary'
      ? colors.cardBorder
      : variant === 'ghost'
        ? colors.primary
        : bgColor;

  return (
    <TouchableOpacity
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{disabled: isDisabled, busy: loading}}
      style={[
        styles.base,
        fullWidth ? styles.fullWidth : styles.autoWidth,
        (variant === 'secondary' || variant === 'ghost') && styles.outlined,
        {
          backgroundColor: bgColor,
          borderColor,
          borderRadius: radii.md,
          minWidth: MIN_TOUCH_TARGET,
          minHeight: sizeStyle.height,
          paddingHorizontal: sizeStyle.paddingHorizontal,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <View style={[styles.content, {gap: spacing.sm}]}>
          {icon && <Feather name={icon} size={sizeStyle.iconSize} color={textColor} />}
          <Text
            style={[styles.label, {color: textColor, fontSize: sizeStyle.fontSize}]}
            numberOfLines={1}>
            {label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

// Provides consistent spacing between multiple buttons
export const ButtonGroup: React.FC<{children: React.ReactNode; horizontal?: boolean}> = ({
  children,
  horizontal = false,
}) => (
  <View style={[styles.group, horizontal && styles.groupHorizontal]}>{children}</View>
);

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  autoWidth: {
    alignSelf: 'flex-start',
  },
  outlined: {
    borderWidth: 1.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '600',
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  group: {
    gap: 12,
  },
  groupHorizontal: {
    flexDirection: 'row',
  },
});
