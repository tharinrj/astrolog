// src/components/StateView.tsx
// Unified loading / error / empty state renderer
import React from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {Feather} from '@expo/vector-icons';
import {Button} from './Button';
import type {FeatherIconName} from './IconButton';
import {useTheme} from '../theme/useTheme';

// ─── Loading ──────────────────────────────────────────────────────────────────

export const LoadingView: React.FC<{message?: string; testID?: string}> = ({
  message = 'Loading…',
  testID,
}) => {
  const {colors, spacing} = useTheme();
  return (
    <View testID={testID} style={[styles.center, {padding: spacing['3xl']}]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text
        style={[
          styles.messageText,
          {color: colors.textSecondary, marginTop: spacing.md},
        ]}>
        {message}
      </Text>
    </View>
  );
};

// ─── Shared Status Layout ─────────────────────────────────────────────────────

interface StatusContentProps {
  icon: FeatherIconName;
  iconColor: string;
  iconBackgroundColor: string;
  title: string;
  message: string;
  action?: {label: string; onPress: () => void; icon?: FeatherIconName};
  testID?: string;
}

const StatusContent: React.FC<StatusContentProps> = ({
  icon,
  iconColor,
  iconBackgroundColor,
  title,
  message,
  action,
  testID,
}) => {
  const {colors, spacing, radii} = useTheme();
  return (
    <View testID={testID} style={[styles.center, {padding: spacing['3xl']}]}>
      <View
        style={[
          styles.iconWrapper,
          {
            backgroundColor: iconBackgroundColor,
            borderRadius: radii.full,
            padding: spacing.base,
            marginBottom: spacing.base,
          },
        ]}>
        <Feather name={icon} size={36} color={iconColor} />
      </View>
      <Text
        style={[
          styles.titleText,
          {color: colors.textPrimary, marginBottom: spacing.sm},
        ]}>
        {title}
      </Text>
      <Text
        style={[
          styles.messageText,
          {color: colors.textSecondary},
          Boolean(action) && {marginBottom: spacing.lg},
        ]}>
        {message}
      </Text>
      {action && (
        <Button
          label={action.label}
          icon={action.icon}
          onPress={action.onPress}
          variant="primary"
          size="sm"
          fullWidth={false}
        />
      )}
    </View>
  );
};

// ─── Error ────────────────────────────────────────────────────────────────────

export interface ErrorViewProps {
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  testID?: string;
}

export const ErrorView: React.FC<ErrorViewProps> = ({
  title = 'Something went wrong',
  message = 'Please check your connection and try again.',
  retryLabel = 'Retry',
  onRetry,
  testID,
}) => {
  const {colors} = useTheme();
  return (
    <StatusContent
      testID={testID}
      icon="alert-circle"
      iconColor={colors.error}
      iconBackgroundColor={colors.errorBackground}
      title={title}
      message={message}
      action={
        onRetry ? {label: retryLabel, icon: 'refresh-cw', onPress: onRetry} : undefined
      }
    />
  );
};

// ─── Empty ────────────────────────────────────────────────────────────────────

export interface EmptyViewProps {
  icon?: FeatherIconName;
  title?: string;
  message?: string;
  action?: {label: string; onPress: () => void; icon?: FeatherIconName};
  testID?: string;
}

export const EmptyView: React.FC<EmptyViewProps> = ({
  icon = 'inbox',
  title = 'Nothing here yet',
  message = 'Your list is empty.',
  action,
  testID,
}) => {
  const {colors} = useTheme();
  return (
    <StatusContent
      testID={testID}
      icon={icon}
      iconColor={colors.primary}
      iconBackgroundColor={colors.primaryLight}
      title={title}
      message={message}
      action={action}
    />
  );
};

// ─── Compound export ──────────────────────────────────────────────────────────

export type StateViewVariant =
  | {state: 'loading'; message?: string; testID?: string}
  | {
      state: 'error';
      title?: string;
      message?: string;
      retryLabel?: string;
      onRetry?: () => void;
      testID?: string;
    }
  | {
      state: 'empty';
      icon?: FeatherIconName;
      title?: string;
      message?: string;
      action?: {label: string; onPress: () => void; icon?: FeatherIconName};
      testID?: string;
    };

export const StateView: React.FC<StateViewVariant> = props => {
  switch (props.state) {
    case 'loading':
      return <LoadingView message={props.message} testID={props.testID} />;
    case 'error':
      return (
        <ErrorView
          title={props.title}
          message={props.message}
          retryLabel={props.retryLabel}
          onRetry={props.onRetry}
          testID={props.testID}
        />
      );
    case 'empty':
      return (
        <EmptyView
          icon={props.icon}
          title={props.title}
          message={props.message}
          action={props.action}
          testID={props.testID}
        />
      );
  }
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  messageText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
});
