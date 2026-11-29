// src/features/auth/authApi.ts
// RTK Query endpoints for DummyJSON authentication.
import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import type {RootState} from '../../app/store';

// ─── Response & Request Types ─────────────────────────────────────────────────

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
  accessToken: string;
  refreshToken: string;
}

/** What /auth/me returns (no token fields in body) */
export interface MeUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
}

export interface LoginRequest {
  username: string;
  password: string;
  expiresInMins: number;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
}

export interface RegisterResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
}

// ─── API Slice ────────────────────────────────────────────────────────────────

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://dummyjson.com',
    prepareHeaders: (headers, {getState}) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: builder => ({
    login: builder.mutation<AuthUser, LoginRequest>({
      query: body => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
    }),
    getMe: builder.query<MeUser, void>({
      query: () => '/auth/me',
    }),
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: body => ({
        url: '/users/add',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const {useLoginMutation, useGetMeQuery, useRegisterMutation} = authApi;
