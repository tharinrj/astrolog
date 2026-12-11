// src/features/auth/RegisterScreen.tsx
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
import {registerSchema, type RegisterFormValues} from './schemas';
import {useRegisterMutation} from './authApi';
import {AuthFeedbackBanner} from './AuthFeedbackBanner';
import {extractAuthErrorMessage} from './utils';
import {ScreenWrapper} from '../../components/ScreenWrapper';
import {Button} from '../../components/Button';
import {useTheme} from '../../theme/useTheme';
import type {AuthStackParamList} from '../../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

interface FieldConfig {
  name: keyof RegisterFormValues;
  label: string;
  placeholder: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  secure?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address';
}

const FIELDS: FieldConfig[] = [
  {name: 'firstName', label: 'First Name', placeholder: 'Jane', icon: 'user', autoCapitalize: 'words'},
  {name: 'lastName', label: 'Last Name', placeholder: 'Doe', icon: 'user', autoCapitalize: 'words'},
  {name: 'email', label: 'Email', placeholder: 'jane@example.com', icon: 'mail', keyboardType: 'email-address', autoCapitalize: 'none'},
  {name: 'username', label: 'Username', placeholder: 'jane_doe', icon: 'at-sign', autoCapitalize: 'none'},
  {name: 'password', label: 'Password', placeholder: 'Min. 8 characters', icon: 'lock', secure: true},
  {name: 'confirmPassword', label: 'Confirm Password', placeholder: 'Re-enter password', icon: 'lock', secure: true},
];

const RegisterScreen: React.FC<Props> = ({navigation}) => {
  const {colors, spacing, radii, typography} = useTheme();
  const [registerMutation, {isLoading}] = useRegisterMutation();
  const [visibleFields, setVisibleFields] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{variant: 'error' | 'success'; message: string} | null>(
    null,
  );

  const toggleVisible = (name: string): void =>
    setVisibleFields(prev => ({...prev, [name]: !prev[name]}));

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {firstName: '', lastName: '', email: '', username: '', password: '', confirmPassword: ''},
  });

  const onSubmit = async (values: RegisterFormValues): Promise<void> => {
    setFeedback(null);
    try {
      await registerMutation({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        username: values.username,
        password: values.password,
      }).unwrap();

      setFeedback({
        variant: 'success',
        message: `Welcome, ${values.firstName}! Your account was simulated via DummyJSON. Note: DummyJSON only signs in pre-seeded demo accounts (e.g. emilys / emilyspass).`,
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: extractAuthErrorMessage(
          err,
          'Unable to create your account. Please check your details and try again.',
        ),
      });
    }
  };

  return (
    <ScreenWrapper scrollable avoidKeyboard edges={['top', 'left', 'right', 'bottom']}>
      <View style={[styles.container, {padding: spacing.xl}]}>
        {/* Header */}
        <View style={[styles.headerRow, {marginBottom: spacing.xl}]}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
            accessibilityRole="button"
            accessibilityLabel="Go back">
            <Feather name="arrow-left" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.title, {color: colors.textPrimary, fontSize: typography.fontSizes.xl, marginLeft: spacing.md}]}>
            Create Account
          </Text>
        </View>

        {/* Dynamic fields */}
        {FIELDS.map(field => (
          <View key={field.name} style={[styles.fieldWrapper, {marginBottom: spacing.base}]}>
            <Text style={[styles.label, {color: colors.textSecondary, marginBottom: spacing.xs}]}>
              {field.label}
            </Text>
            <Controller
              control={control}
              name={field.name}
              render={({field: {onChange, onBlur, value}}) => (
                <View
                  style={[
                    styles.inputRow,
                    {
                      backgroundColor: colors.inputBackground,
                      borderColor: errors[field.name] ? colors.error : colors.inputBorder,
                      borderRadius: radii.md,
                    },
                  ]}>
                  <Feather name={field.icon} size={18} color={colors.iconDefault} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, {color: colors.textPrimary}]}
                    placeholder={field.placeholder}
                    placeholderTextColor={colors.textTertiary}
                    secureTextEntry={field.secure ? !visibleFields[field.name] : false}
                    autoCapitalize={field.autoCapitalize ?? 'none'}
                    keyboardType={field.keyboardType ?? 'default'}
                    autoCorrect={false}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={text => {
                      if (feedback) setFeedback(null);
                      onChange(text);
                    }}
                    returnKeyType="next"
                    accessibilityLabel={field.label}
                  />
                  {field.secure && (
                    <TouchableOpacity
                      onPress={() => toggleVisible(field.name)}
                      hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
                      style={styles.eyeButton}
                      accessibilityLabel={visibleFields[field.name] ? `Hide ${field.label}` : `Show ${field.label}`}>
                      <Feather
                        name={visibleFields[field.name] ? 'eye-off' : 'eye'}
                        size={18}
                        color={colors.iconDefault}
                      />
                    </TouchableOpacity>
                  )}
                </View>
              )}
            />
            {errors[field.name] && (
              <Text style={[styles.errorText, {color: colors.error}]}>
                {errors[field.name]?.message}
              </Text>
            )}
          </View>
        ))}

        <View style={{marginTop: spacing.md}}>
          {feedback && (
            <AuthFeedbackBanner
              variant={feedback.variant}
              message={feedback.message}
              actionLabel={feedback.variant === 'success' ? 'Go to Sign In' : undefined}
              onActionPress={
                feedback.variant === 'success' ? () => navigation.navigate('Login') : undefined
              }
              testID="register-feedback-banner"
            />
          )}
          <Button
            label="Create Account"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            icon="user-plus"
            size="lg"
          />
        </View>

        {/* Footer */}
        <View style={[styles.footer, {marginTop: spacing.lg}]}>
          <Text style={[styles.footerText, {color: colors.textSecondary}]}>
            Already have an account?{' '}
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
            accessibilityRole="button"
            accessibilityLabel="Go to Login screen">
            <Text style={[styles.footerLink, {color: colors.primary}]}>Sign in</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  headerRow: {flexDirection: 'row', alignItems: 'center'},
  title: {fontWeight: '700'},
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
  eyeButton: {padding: 4},
  errorText: {fontSize: 12, marginTop: 4, fontWeight: '500'},
  footer: {flexDirection: 'row', justifyContent: 'center', alignItems: 'center'},
  footerText: {fontSize: 14},
  footerLink: {fontSize: 14, fontWeight: '700'},
});

export default RegisterScreen;
