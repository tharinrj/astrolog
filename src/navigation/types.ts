// src/navigation/types.ts
// Typed param lists for all navigation stacks/tabs
import type {NavigatorScreenParams} from '@react-navigation/native';

// ─── Auth Stack ───────────────────────────────────────────────────────────────
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// ─── Home Stack (nested in HomeTab) ──────────────────────────────────────────
export type HomeStackParamList = {
  Home: undefined;
  ArticleDetails: {articleId: number};
};

// ─── Main Bottom Tabs ─────────────────────────────────────────────────────────
export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList> | undefined;
  FavouritesTab: undefined;
  ProfileTab: undefined;
};

// ─── Root ─────────────────────────────────────────────────────────────────────
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
