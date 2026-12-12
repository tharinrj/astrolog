// src/navigation/MainTabs.tsx
import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Feather} from '@expo/vector-icons';
import {useTheme} from '../theme/useTheme';
import {useAppSelector} from '../app/hooks';
import {selectFavouritesCount} from '../features/favourites/favouritesSlice';
import type {MainTabParamList} from './types';
import HomeStack from './HomeStack';
import FavouritesScreen from '../features/favourites/FavouritesScreen';
import ProfileScreen from '../features/profile/ProfileScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabs: React.FC = () => {
  const {colors, typography} = useTheme();
  const favouritesCount = useAppSelector(selectFavouritesCount);

  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBarBackground,
          borderTopColor: colors.divider,
        },
        tabBarLabelStyle: {
          fontSize: typography.fontSizes.xs,
          fontWeight: typography.fontWeights.medium,
        },
        tabBarIcon: ({color, size}) => {
          let iconName: React.ComponentProps<typeof Feather>['name'] = 'home';
          if (route.name === 'HomeTab') iconName = 'home';
          else if (route.name === 'FavouritesTab') iconName = 'bookmark';
          else if (route.name === 'ProfileTab') iconName = 'user';
          return <Feather name={iconName} size={size} color={color} />;
        },
      })}>
      <Tab.Screen name="HomeTab" component={HomeStack} options={{tabBarLabel: 'Explore'}} />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
        options={{
          tabBarLabel: 'Saved',
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.primary,
            color: colors.textInverse,
            fontSize: typography.fontSizes.xs,
          },
        }}
      />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{tabBarLabel: 'Profile'}} />
    </Tab.Navigator>
  );
};

export default MainTabs;
