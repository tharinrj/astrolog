// Minimum 48dp touch target — wraps a Feather icon in a pressable with hitSlop
import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {Feather} from '@expo/vector-icons';
import {useTheme} from '../theme/useTheme';
import {MIN_TOUCH_TARGET} from '../theme/tokens';

export type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

export interface IconButtonProps {
  name: FeatherIconName;
  onPress: () => void;
  size?: number;
  color?: string;
  disabled?: boolean;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  badge?: boolean;
}

const HIT_SLOP = {top: 8, bottom: 8, left: 8, right: 8} as const;

export const IconButton: React.FC<IconButtonProps> = ({
  name,
  onPress,
  size = 22,
  color,
  disabled = false,
  accessibilityLabel,
  style,
  testID,
  badge = false,
}) => {
  const {colors} = useTheme();
  const iconColor = color ?? colors.iconDefault;

  return (
    <TouchableOpacity
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      hitSlop={HIT_SLOP}
      activeOpacity={0.65}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{disabled}}
      style={[styles.container, style]}>
      <Feather
        name={name}
        size={size}
        color={disabled ? colors.textDisabled : iconColor}
      />
      {badge && (
        <View
          style={[styles.badge, {backgroundColor: colors.primary}]}
          accessibilityElementsHidden
        />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
});
