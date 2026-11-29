// src/navigation/HomeStack.tsx
import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {HomeStackParamList} from './types';
import HomeScreen from '../features/articles/HomeScreen';
import ArticleDetailsScreen from '../features/articles/ArticleDetailsScreen';

const Stack = createNativeStackNavigator<HomeStackParamList>();

const HomeStack: React.FC = () => (
  <Stack.Navigator screenOptions={{headerShown: false}}>
    <Stack.Screen name="Home" component={HomeScreen} />
    <Stack.Screen name="ArticleDetails" component={ArticleDetailsScreen} />
  </Stack.Navigator>
);

export default HomeStack;
