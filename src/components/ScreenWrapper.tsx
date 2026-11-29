// Provides safe area insets, themed background, and optional scroll/keyboard handling
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {SafeAreaView, type Edge} from 'react-native-safe-area-context';
import {useTheme} from '../theme/useTheme';

export interface ScreenWrapperProps {
  children: React.ReactNode;
  /** Render content inside a ScrollView */
  scrollable?: boolean;
  /** Avoid keyboard overlap (enable for forms) */
  avoidKeyboard?: boolean;
  /** Safe area edges to apply (defaults to all edges) */
  edges?: readonly Edge[];
  /** Additional styles for the inner content container */
  contentStyle?: StyleProp<ViewStyle>;
  /** Additional styles for the outer wrapper */
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const DEFAULT_EDGES: readonly Edge[] = ['top', 'right', 'bottom', 'left'];

export const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  scrollable = false,
  avoidKeyboard = false,
  edges = DEFAULT_EDGES,
  contentStyle,
  style,
  testID,
}) => {
  const {colors, isDark} = useTheme();

  const inner = scrollable ? (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.scrollContent, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, contentStyle]}>{children}</View>
  );

  const content = avoidKeyboard ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      {inner}
    </KeyboardAvoidingView>
  ) : (
    inner
  );

  return (
    <SafeAreaView
      testID={testID}
      edges={edges}
      style={[styles.safe, {backgroundColor: colors.background}, style]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {content}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
