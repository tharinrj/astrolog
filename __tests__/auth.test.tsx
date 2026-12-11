import React, {act} from 'react';
import {Platform} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import {Provider} from 'react-redux';
import {configureStore} from '@reduxjs/toolkit';
import {createRoot} from 'test-renderer';
import authReducer, {readStoredToken} from '../src/features/auth/authSlice';
import themeReducer from '../src/theme/themeSlice';
import {authApi} from '../src/features/auth/authApi';
import {extractAuthErrorMessage} from '../src/features/auth/utils';
import {
  saveAccessToken,
  saveRefreshToken,
  getAccessToken,
  clearTokens,
} from '../src/features/auth/secureTokenService';
import LoginScreen from '../src/features/auth/LoginScreen';

function createTestStore() {
  return configureStore({
    reducer: {
      theme: themeReducer,
      auth: authReducer,
      [authApi.reducerPath]: authApi.reducer,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({serializableCheck: false}).concat(authApi.middleware),
  });
}

describe('auth utils', () => {
  it('extracts API message from RTK Query error payload', () => {
    const err = {status: 400, data: {message: 'Invalid credentials'}};
    expect(extractAuthErrorMessage(err, 'Fallback')).toBe('Invalid credentials');
  });

  it('returns friendly message for network FETCH_ERROR', () => {
    const err = {status: 'FETCH_ERROR', error: 'TypeError: Failed to fetch'};
    expect(extractAuthErrorMessage(err, 'Fallback')).toBe(
      'Network error. Please check your connection and try again.',
    );
  });

  it('falls back when error has no usable message', () => {
    expect(extractAuthErrorMessage(null, 'Fallback')).toBe('Fallback');
  });
});

describe('authSlice hydration', () => {
  it('stops hydrating when no stored token is found', () => {
    const state = authReducer(undefined, readStoredToken.fulfilled(null, 'req-1', undefined));
    expect(state.accessToken).toBeNull();
    expect(state.isHydrating).toBe(false);
    expect(state.hydrated).toBe(true);
  });

  it('keeps hydrating until /auth/me resolves when a stored token exists', () => {
    const state = authReducer(undefined, readStoredToken.fulfilled('jwt-123', 'req-1', undefined));
    expect(state.accessToken).toBe('jwt-123');
    expect(state.isHydrating).toBe(true);
    expect(state.hydrated).toBe(false);
  });
});

describe('secureTokenService', () => {
  const originalOS = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', {value: originalOS, configurable: true});
    jest.clearAllMocks();
  });

  it('stores and clears tokens in memory on web without calling SecureStore', async () => {
    Object.defineProperty(Platform, 'OS', {value: 'web', configurable: true});

    await saveAccessToken('web-access');
    await saveRefreshToken('web-refresh');
    expect(await getAccessToken()).toBe('web-access');
    expect(SecureStore.setItemAsync).not.toHaveBeenCalled();

    await clearTokens();
    expect(await getAccessToken()).toBeNull();
  });

  it('uses SecureStore on native platforms', async () => {
    Object.defineProperty(Platform, 'OS', {value: 'ios', configurable: true});

    await saveAccessToken('native-access');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('astrolog_access_token', 'native-access');
  });
});

describe('LoginScreen', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('displays an inline error banner when login fails with Invalid credentials', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue(
      new Response(JSON.stringify({message: 'Invalid credentials'}), {
        status: 400,
        headers: {'Content-Type': 'application/json'},
      }),
    ) as unknown as typeof fetch;

    const testStore = createTestStore();
    const navigation = {navigate: jest.fn(), goBack: jest.fn()} as unknown as React.ComponentProps<
      typeof LoginScreen
    >['navigation'];
    const route = {key: 'Login-1', name: 'Login' as const, params: undefined};

    const root = createRoot();
    await act(async () => {
      root.render(
        <Provider store={testStore}>
          <LoginScreen navigation={navigation} route={route} />
        </Provider>,
      );
    });

    const inputs = root.container.queryAll(
      node => typeof node.props?.onChangeText === 'function',
    );
    expect(inputs.length).toBe(2);

    await act(async () => {
      inputs[0].props.onChangeText('wronguser');
      inputs[1].props.onChangeText('wrongpass');
    });

    const [signInButton] = root.container.queryAll(
      node => node.props?.accessibilityLabel === 'Sign In',
    );
    expect(signInButton).toBeDefined();

    await act(async () => {
      inputs[1].props.onSubmitEditing();
      await Promise.resolve();
      await Promise.resolve();
    });

    const [banner] = root.container.queryAll(
      node => node.props?.testID === 'login-error-banner',
      {matchDeepestOnly: true},
    );
    expect(banner).toBeDefined();
    expect(JSON.stringify(banner.toJSON())).toContain('Invalid credentials');

    await act(async () => {
      root.unmount();
    });
  });
});
