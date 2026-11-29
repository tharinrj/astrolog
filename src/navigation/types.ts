// src/navigation/types.ts
// Typed param lists for all navigation stacks/tabs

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
  HomeTab: undefined;
  FavouritesTab: undefined;
  ProfileTab: undefined;
};

// ─── Root ─────────────────────────────────────────────────────────────────────
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};
