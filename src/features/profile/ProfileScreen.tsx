// src/features/profile/ProfileScreen.tsx
// User profile, persisted Dark Mode toggle, saved log summary, and Logout.

import React, {useState} from 'react';
import {Alert, Image, Platform, StyleSheet, Switch, Text, View} from 'react-native';
import {Feather} from '@expo/vector-icons';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {logoutAndClear, selectCurrentUser} from '../auth/authSlice';
import {authApi} from '../auth/authApi';
import {selectFavourites} from '../favourites/favouritesSlice';
import {normalizeImageUrl} from '../articles/utils';
import {setThemeMode} from '../../theme/themeSlice';
import {useTheme} from '../../theme/useTheme';
import {MIN_TOUCH_TARGET, palette} from '../../theme/tokens';
import {ScreenWrapper} from '../../components/ScreenWrapper';
import {Button} from '../../components/Button';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(firstName?: string, lastName?: string, username?: string): string {
  const first = firstName?.trim().charAt(0) ?? '';
  const last = lastName?.trim().charAt(0) ?? '';
  const combined = `${first}${last}`.toUpperCase();
  if (combined.length > 0) return combined;
  return (username?.trim().charAt(0) ?? 'A').toUpperCase();
}

// ─── Component ────────────────────────────────────────────────────────────────

const ProfileScreen: React.FC = () => {
  const {colors, spacing, radii, typography, isDark} = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const favourites = useAppSelector(selectFavourites);

  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const avatarUri = normalizeImageUrl(user?.image);
  const showAvatar = Boolean(avatarUri) && failedAvatarUrl !== avatarUri;

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
    user?.username ||
    'Space Explorer';

  const notesCount = favourites.filter(item => Boolean(item.note)).length;
  const photosCount = favourites.filter(item => Boolean(item.photoUri)).length;

  const performLogout = async (): Promise<void> => {
    setIsLoggingOut(true);
    try {
      await dispatch(logoutAndClear());
      dispatch(authApi.util.resetApiState());
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleLogoutPress = (): void => {
    if (Platform.OS === 'web') {
      void performLogout();
      return;
    }

    Alert.alert('Log Out', 'Are you sure you want to log out of AstroLog?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => {
          void performLogout();
        },
      },
    ]);
  };

  return (
    <ScreenWrapper scrollable edges={['top', 'left', 'right']}>
      <View style={[styles.container, {padding: spacing.base, paddingBottom: spacing['3xl']}]}>
        {/* Screen Heading */}
        <View style={[styles.header, {paddingTop: spacing.sm, marginBottom: spacing.lg}]}>
          <Text
            style={[
              styles.screenTitle,
              {color: colors.textPrimary, fontSize: typography.fontSizes.xl},
            ]}>
            Profile
          </Text>
        </View>

        {/* User Info Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
              borderRadius: radii.lg,
              padding: spacing.lg,
              marginBottom: spacing.base,
            },
          ]}>
          <View style={styles.profileRow}>
            {showAvatar ? (
              <Image
                source={{uri: avatarUri}}
                style={[styles.avatar, {borderRadius: radii.full, borderColor: colors.primary}]}
                onError={() => setFailedAvatarUrl(avatarUri)}
                accessibilityLabel={`${fullName} profile picture`}
              />
            ) : (
              <View
                style={[
                  styles.avatar,
                  styles.avatarFallback,
                  {
                    backgroundColor: colors.primaryLight,
                    borderRadius: radii.full,
                    borderColor: colors.primary,
                  },
                ]}>
                <Text
                  style={[
                    styles.initials,
                    {color: colors.primary, fontSize: typography.fontSizes.lg},
                  ]}>
                  {getInitials(user?.firstName, user?.lastName, user?.username)}
                </Text>
              </View>
            )}

            <View style={[styles.userMeta, {marginLeft: spacing.base}]}>
              <Text
                style={[
                  styles.fullName,
                  {color: colors.textPrimary, fontSize: typography.fontSizes.lg},
                ]}
                numberOfLines={1}>
                {fullName}
              </Text>
              {user?.username && (
                <Text
                  style={[
                    styles.username,
                    {
                      color: colors.primary,
                      fontSize: typography.fontSizes.sm,
                      marginTop: 2,
                    },
                  ]}
                  numberOfLines={1}>
                  @{user.username}
                </Text>
              )}
              {user?.email && (
                <View style={[styles.emailRow, {marginTop: spacing.xs}]}>
                  <Feather name="mail" size={14} color={colors.textSecondary} />
                  <Text
                    style={[
                      styles.email,
                      {
                        color: colors.textSecondary,
                        fontSize: typography.fontSizes.xs,
                        marginLeft: spacing.xs,
                      },
                    ]}
                    numberOfLines={1}>
                    {user.email}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Activity Stats Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
              borderRadius: radii.lg,
              padding: spacing.base,
              marginBottom: spacing.base,
            },
          ]}>
          <Text
            style={[
              styles.sectionLabel,
              {
                color: colors.textSecondary,
                fontSize: typography.fontSizes.xs,
                marginBottom: spacing.md,
              },
            ]}>
            FIELD LOG SUMMARY
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Feather name="bookmark" size={18} color={colors.primary} />
              <Text
                style={[
                  styles.statValue,
                  {color: colors.textPrimary, fontSize: typography.fontSizes.lg},
                ]}>
                {favourites.length}
              </Text>
              <Text style={[styles.statLabel, {color: colors.textSecondary, fontSize: typography.fontSizes.xs}]}>
                Saved
              </Text>
            </View>

            <View style={[styles.statDivider, {backgroundColor: colors.divider}]} />

            <View style={styles.statItem}>
              <Feather name="file-text" size={18} color={colors.accent} />
              <Text
                style={[
                  styles.statValue,
                  {color: colors.textPrimary, fontSize: typography.fontSizes.lg},
                ]}>
                {notesCount}
              </Text>
              <Text style={[styles.statLabel, {color: colors.textSecondary, fontSize: typography.fontSizes.xs}]}>
                Notes
              </Text>
            </View>

            <View style={[styles.statDivider, {backgroundColor: colors.divider}]} />

            <View style={styles.statItem}>
              <Feather name="camera" size={18} color={colors.warning} />
              <Text
                style={[
                  styles.statValue,
                  {color: colors.textPrimary, fontSize: typography.fontSizes.lg},
                ]}>
                {photosCount}
              </Text>
              <Text style={[styles.statLabel, {color: colors.textSecondary, fontSize: typography.fontSizes.xs}]}>
                Photos
              </Text>
            </View>
          </View>
        </View>

        {/* Preferences Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
              borderRadius: radii.lg,
              padding: spacing.base,
              marginBottom: spacing.xl,
            },
          ]}>
          <Text
            style={[
              styles.sectionLabel,
              {
                color: colors.textSecondary,
                fontSize: typography.fontSizes.xs,
                marginBottom: spacing.sm,
              },
            ]}>
            PREFERENCES
          </Text>

          <View style={styles.settingRow}>
            <View style={[styles.settingIconBox, {backgroundColor: colors.primaryLight, borderRadius: radii.md}]}>
              <Feather name={isDark ? 'moon' : 'sun'} size={20} color={colors.primary} />
            </View>
            <View style={[styles.settingText, {marginLeft: spacing.md}]}>
              <Text
                style={[
                  styles.settingTitle,
                  {color: colors.textPrimary, fontSize: typography.fontSizes.base},
                ]}>
                Dark Mode
              </Text>
              <Text
                style={[
                  styles.settingSubtitle,
                  {color: colors.textSecondary, fontSize: typography.fontSizes.xs},
                ]}>
                {isDark ? 'Deep space dark theme' : 'Bright daylight theme'}
              </Text>
            </View>
            <Switch
              testID="dark-mode-switch"
              value={isDark}
              onValueChange={nextDark => {
                dispatch(setThemeMode(nextDark ? 'dark' : 'light'));
              }}
              trackColor={{false: colors.inputBorder, true: colors.primary}}
              thumbColor={palette.white}
              accessibilityLabel="Toggle Dark Mode"
            />
          </View>
        </View>

        {/* Logout */}
        <Button
          testID="logout-button"
          label="Log Out"
          icon="log-out"
          variant="danger"
          size="lg"
          loading={isLoggingOut}
          onPress={handleLogoutPress}
        />
      </View>
    </ScreenWrapper>
  );
};

export default ProfileScreen;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {},
  screenTitle: {
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  card: {
    borderWidth: 1,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderWidth: 2,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontWeight: '700',
  },
  userMeta: {
    flex: 1,
  },
  fullName: {
    fontWeight: '700',
  },
  username: {
    fontWeight: '600',
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  email: {
    flexShrink: 1,
  },
  sectionLabel: {
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontWeight: '700',
  },
  statLabel: {
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 36,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: MIN_TOUCH_TARGET,
  },
  settingIconBox: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingText: {
    flex: 1,
    marginRight: 8,
  },
  settingTitle: {
    fontWeight: '600',
  },
  settingSubtitle: {
    marginTop: 2,
  },
});
