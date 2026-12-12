// src/navigation/RootNavigator.tsx
// Handles startup hydration (SecureStore -> /auth/me) and routes
// between AuthStack and MainTabs.
import React, {useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useAppDispatch, useAppSelector} from '../app/hooks';
import {
  readStoredToken,
  selectIsHydrating,
  selectIsAuthenticated,
  setHydratedUser,
  setHydrationFailed,
  selectAccessToken,
} from '../features/auth/authSlice';
import {clearTokens} from '../features/auth/secureTokenService';
import {authApi} from '../features/auth/authApi';
import {hydrateTheme} from '../theme/themeSlice';
import {hydrateFavourites} from '../features/favourites/favouritesSlice';
import {LoadingView} from '../components/StateView';
import {ScreenWrapper} from '../components/ScreenWrapper';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import type {RootStackParamList} from './types';

const Root = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const isHydrating = useAppSelector(selectIsHydrating);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const accessToken = useAppSelector(selectAccessToken);

  useEffect(() => {
    const hydrate = async (): Promise<void> => {
      // 1. Load persisted theme and favourites in parallel
      void dispatch(hydrateTheme());
      void dispatch(hydrateFavourites());

      // 2. Read access token from SecureStore
      await dispatch(readStoredToken());
    };

    void hydrate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 3. Once we have the token in state, call /auth/me to restore the user profile
  useEffect(() => {
    if (!isHydrating || accessToken === null) {
      return;
    }

    const fetchMe = async (): Promise<void> => {
      try {
        const result = await dispatch(
          authApi.endpoints.getMe.initiate(undefined, {forceRefetch: true}),
        );

        if ('data' in result && result.data) {
          dispatch(setHydratedUser(result.data));
        } else {
          // Token exists but /auth/me failed (expired / 401)
          await clearTokens();
          dispatch(setHydrationFailed());
        }
      } catch {
        await clearTokens();
        dispatch(setHydrationFailed());
      }
    };

    void fetchMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  // Show splash/loading while hydrating
  if (isHydrating) {
    return (
      <ScreenWrapper>
        <LoadingView message="Starting AstroLog…" />
      </ScreenWrapper>
    );
  }

  return (
    <NavigationContainer>
      <Root.Navigator screenOptions={{headerShown: false}}>
        {isAuthenticated ? (
          <Root.Screen name="Main" component={MainTabs} />
        ) : (
          <Root.Screen name="Auth" component={AuthStack} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
