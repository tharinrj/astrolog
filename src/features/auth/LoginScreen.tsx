// src/features/auth/LoginScreen.tsx
import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useForm, Controller} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Feather} from '@expo/vector-icons';
import {useAppDispatch} from '../../app/hooks';
import {loginSchema, type LoginFormValues} from './schemas';
import {useLoginMutation} from './authApi';
import {loginSuccess} from './authSlice';
import type {MeUser} from './authApi';
import {AuthFeedbackBanner} from './AuthFeedbackBanner';
import {extractAuthErrorMessage} from './utils';
import {ScreenWrapper} from '../../components/ScreenWrapper';
import {Button} from '../../components/Button';
import {IconButton} from '../../components/IconButton';
import {MIN_TOUCH_TARGET} from '../../theme/tokens';
import {useTheme} from '../../theme/useTheme';
import type {AuthStackParamList} from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const LoginScreen: React.FC<Props> = ({navigation}) => {
  const {colors, spacing, radii, typography} = useTheme();
  const dispatch = useAppDispatch();
  const [loginMutation, {isLoading}] = useLoginMutation();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {username: '', password: ''},
  });

  const onSubmit = async (values: LoginFormValues): Promise<void> => {
    setAuthError(null);
    try {
      const result = await loginMutation({
        username: values.username,
        password: values.password,
        expiresInMins: 1440,
      }).unwrap();

      const user: MeUser = {
        id: result.id,
        username: result.username,
        email: result.email,
        firstName: result.firstName,
        lastName: result.lastName,
        image: result.image,
      };

      await dispatch(loginSuccess({user, accessToken: result.accessToken, refreshToken: result.refreshToken}));
    } catch (err) {
      setAuthError(
        extractAuthErrorMessage(err, 'Invalid username or password. Please try again.'),
      );
    }
  };

  return (
    <ScreenWrapper scrollable avoidKeyboard edges={['top', 'left', 'right', 'bottom']}>
      <View style={[styles.container, {padding: spacing.xl}]}>
        {/* Header */}
        <View style={[styles.header, {marginBottom: spacing['2xl']}]}>
          <Feather name="feather" size={48} color={colors.primary} />
          <Text style={[styles.appName, {color: colors.textPrimary, fontSize: typography.fontSizes['2xl'], marginTop: spacing.md}]}>
            AstroLog
          </Text>
          <Text style={[styles.tagline, {color: colors.textSecondary, fontSize: typography.fontSizes.base, marginTop: spacing.xs}]}>
            Your space & science companion
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Username */}
          <View style={[styles.fieldWrapper, {marginBottom: spacing.base}]}>
            <Text style={[styles.label, {color: colors.textSecondary, marginBottom: spacing.xs}]}>
              Username
            </Text>
            <Controller
              control={control}
              name="username"
              render={({field: {onChange, onBlur, value}}) => (
                <View
                  style={[
                    styles.inputRow,
                    {
                      backgroundColor: colors.inputBackground,
                      borderColor: errors.username ? colors.error : colors.inputBorder,
                      borderRadius: radii.md,
                    },
                  ]}>
                  <Feather name="user" size={18} color={colors.iconDefault} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, {color: colors.textPrimary}]}
                    placeholder="Enter your username"
                    placeholderTextColor={colors.textTertiary}
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={text => {
                      if (authError) setAuthError(null);
                      onChange(text);
                    }}
                    returnKeyType="next"
                    accessibilityLabel="Username"
                  />
                </View>
              )}
            />
            {errors.username && (
              <Text style={[styles.errorText, {color: colors.error}]}>{errors.username.message}</Text>
            )}
          </View>

          {/* Password */}
          <View style={[styles.fieldWrapper, {marginBottom: spacing['2xl']}]}>
            <Text style={[styles.label, {color: colors.textSecondary, marginBottom: spacing.xs}]}>
              Password
            </Text>
            <Controller
              control={control}
              name="password"
              render={({field: {onChange, onBlur, value}}) => (
                <View
                  style={[
                    styles.inputRow,
                    {
                      backgroundColor: colors.inputBackground,
                      borderColor: errors.password ? colors.error : colors.inputBorder,
                      borderRadius: radii.md,
                    },
                  ]}>
                  <Feather name="lock" size={18} color={colors.iconDefault} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, {color: colors.textPrimary}]}
                    placeholder="Enter your password"
                    placeholderTextColor={colors.textTertiary}
                    secureTextEntry={!passwordVisible}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={text => {
                      if (authError) setAuthError(null);
                      onChange(text);
                    }}
                    returnKeyType="done"
                    onSubmitEditing={() => { void handleSubmit(onSubmit)(); }}
                    accessibilityLabel="Password"
                  />
                  <IconButton
                    name={passwordVisible ? 'eye-off' : 'eye'}
                    size={18}
                    onPress={() => setPasswordVisible(v => !v)}
                    accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
                  />
                </View>
              )}
            />
            {errors.password && (
              <Text style={[styles.errorText, {color: colors.error}]}>{errors.password.message}</Text>
            )}
          </View>

          {authError && <AuthFeedbackBanner variant="error" message={authError} testID="login-error-banner" />}

          <Button
            label="Sign In"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            icon="log-in"
            size="lg"
          />
        </View>

        {/* Footer */}
        <View style={[styles.footer, {marginTop: spacing.xl}]}>
          <Text style={[styles.footerText, {color: colors.textSecondary}]}>
            Don&apos;t have an account?{' '}
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Register')}
            style={styles.footerButton}
            accessibilityRole="button"
            accessibilityLabel="Go to Register screen">
            <Text style={[styles.footerLink, {color: colors.primary}]}>Create one</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, justifyContent: 'center'},
  header: {alignItems: 'center'},
  appName: {fontWeight: '800', letterSpacing: 0.5},
  tagline: {textAlign: 'center'},
  form: {},
  fieldWrapper: {},
  label: {fontSize: 14, fontWeight: '600'},
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    minHeight: 48,
    paddingHorizontal: 12,
  },
  inputIcon: {marginRight: 8},
  input: {flex: 1, fontSize: 15, minHeight: 48},
  errorText: {fontSize: 12, marginTop: 4, fontWeight: '500'},
  footer: {flexDirection: 'row', justifyContent: 'center', alignItems: 'center'},
  footerText: {fontSize: 14},
  footerButton: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLink: {fontSize: 14, fontWeight: '700'},
});

export default LoginScreen;
