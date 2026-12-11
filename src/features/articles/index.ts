// src/features/articles/index.ts
// Barrel export for articles feature

// Screens
export {default as HomeScreen} from './HomeScreen';
export {default as ArticleDetailsScreen} from './ArticleDetailsScreen';

// API
export {
  spaceNewsApi,
  useGetArticlesQuery,
  useGetArticleByIdQuery,
} from './spaceNewsApi';
export type {Article, ArticlesResponse} from './spaceNewsApi';

// Utils
export {normalizeImageUrl, formatPublishedDate} from './utils';

// Components
export {ArticleCard} from './ArticleCard';
export type {ArticleCardProps} from './ArticleCard';
