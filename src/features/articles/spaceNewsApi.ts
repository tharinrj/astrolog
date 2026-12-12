// src/features/articles/spaceNewsApi.ts
// RTK Query API for Spaceflight News API v4

import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import {normalizeImageUrl} from './utils';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Article {
  id: number;
  title: string;
  url: string;
  image_url: string;
  news_site: string;
  summary: string;
  published_at: string;
}

export interface ArticlesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Article[];
}

// ─── URL normalisation helper ────────────────────────────────────────────────

function normalizeArticle(article: Article): Article {
  return {
    ...article,
    image_url: normalizeImageUrl(article.image_url),
  };
}

// ─── API slice ────────────────────────────────────────────────────────────────

export const spaceNewsApi = createApi({
  reducerPath: 'spaceNewsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.spaceflightnewsapi.net/v4',
  }),
  tagTypes: ['Articles', 'Article'],
  endpoints: builder => ({
    getArticles: builder.query<ArticlesResponse, void>({
      query: () => '/articles/?limit=20&ordering=-published_at',
      transformResponse: (raw: ArticlesResponse): ArticlesResponse => ({
        ...raw,
        results: raw.results.map(normalizeArticle),
      }),
      providesTags: result =>
        result
          ? [
              ...result.results.map(a => ({type: 'Article' as const, id: a.id})),
              {type: 'Articles' as const},
            ]
          : [{type: 'Articles' as const}],
    }),

    getArticleById: builder.query<Article, number>({
      query: id => `/articles/${id}/`,
      transformResponse: (raw: Article): Article => normalizeArticle(raw),
      providesTags: (_result, _error, id) => [{type: 'Article', id}],
    }),
  }),
});

export const {useGetArticlesQuery, useGetArticleByIdQuery} = spaceNewsApi;
