# AI Usage

This project used AI coding assistants (Antigravity with Gemini and Claude models) as an engineering pair-programming aid during development of **AstroLog**. All generated code, tests, and fixes were reviewed, tested locally, and adjusted before committing.

## What AI was used for

- **Project setup and tooling:** Breaking the assignment into phased milestones, pivoting from an initial bare React Native CLI setup to **Expo SDK 58 (Managed Workflow)** with strict TypeScript, configuring `eslint.config.js` (`eslint-config-expo`), setting up `jest.config.js` and `jest.setup.js`, and troubleshooting Expo Go LAN/firewall and ngrok tunnel startup (`npx expo start --tunnel ngrok`).
- **Architecture and shared UI:** Scaffolding the feature-based `src/` structure, defining light and dark design tokens in `src/theme/tokens.ts`, wiring `themeSlice` with AsyncStorage persistence, and building reusable components (`Button`, `IconButton`, `ScreenWrapper`, and `StateView`) in `src/components/`.
- **Authentication, navigation, and articles feed:** Drafting `authApi.ts` (DummyJSON `/auth/login`, `/auth/me`, and `/users/add`), `schemas.ts` (Zod validation), `secureTokenService.ts` (`expo-secure-store`), `authSlice.ts`, typed React Navigation stacks/tabs (`RootNavigator.tsx`, `AuthStack.tsx`, `MainTabs.tsx`, `HomeStack.tsx`), and the Spaceflight News API v4 integration (`spaceNewsApi.ts`, `HomeScreen.tsx`, `ArticleCard.tsx`, `ArticleDetailsScreen.tsx`).
- **Personal notes and photos twist:** Implementing `favouritesSlice.ts`, Redux listener middleware in `src/app/store.ts` for persistence and orphaned-file cleanup, `FieldNoteSection.tsx`, `PhotoAttachmentPicker.tsx`, `mediaPermissions.ts`, `confirmAction.ts`, and `photoStorageService.ts` (copying picked images into `Paths.document/astrolog_photos/` with `expo-file-system` `Directory` and `File`).
- **Testing, git workflow, and documentation:** Writing unit and render test suites in `__tests__/`, organizing uncommitted work into feature-based commits, and drafting `README.md` and `Demo.md`.

## Cases where AI output was corrected or changed

### 1. Silent sign-in failure on Web, `SecureStore` crash on Web, and startup hydration hang

- **Original AI output:** The initial authentication implementation in `LoginScreen.tsx` and `RegisterScreen.tsx` relied exclusively on `Alert.alert(...)` for login errors and registration confirmation. In `secureTokenService.ts`, all token calls invoked `expo-secure-store` unconditionally, and in `authSlice.ts`, `readStoredToken.fulfilled` always left `isHydrating: true` (expecting `/auth/me` to finish hydration), while `RootNavigator.tsx` checked only `accessToken === null` before calling `/auth/me`.
- **Why it had to change:** When testing sign-in on Expo Web with invalid credentials, DummyJSON returned HTTP 400 (`{"message":"Invalid credentials"}`) in the network tab, yet nothing appeared in the UI because `react-native-web` implements `Alert.alert` as a no-op. In addition, `expo-secure-store` exports an empty object on Web and fails when invoked, and returning `null` from `readStoredToken` when no token existed would leave `isHydrating` stuck at `true` instead of showing the login screen.
- **Change made:**
  - Replaced `Alert.alert` in `LoginScreen.tsx` and `RegisterScreen.tsx` with a cross-platform `AuthFeedbackBanner` component (`src/features/auth/AuthFeedbackBanner.tsx`) and an `extractAuthErrorMessage` helper (`src/features/auth/utils.ts`), and clarified in the registration banner that DummyJSON `/users/add` is simulated.
  - Added `.trim()` to `username` and registration text fields in `src/features/auth/schemas.ts`.
  - Added a `Platform.OS === 'web'` in-memory `Map` fallback (`webMemoryTokens`) in `src/features/auth/secureTokenService.ts` so native builds continue using `expo-secure-store` exclusively and Web avoids writing tokens to plain-text browser storage.
  - Updated `readStoredToken.fulfilled` in `src/features/auth/authSlice.ts` to set `isHydrating = false` and `hydrated = true` when `action.payload === null`, guarded the `/auth/me` effect in `src/navigation/RootNavigator.tsx` with `!isHydrating || accessToken === null`, and added regression tests in `__tests__/auth.test.tsx`.

### 2. Nested interactive `<button>` elements in `ArticleCard` on Web

- **Original AI output:** `src/features/articles/ArticleCard.tsx` originally wrapped the entire card in a `<Pressable accessibilityRole="button">` and rendered the bookmark `<Pressable accessibilityRole="button">` inside its footer, relying on `event.stopPropagation?.()` to separate taps.
- **Why it had to change:** On React Native Web (`react-dom`), `accessibilityRole="button"` renders HTML `<button>` elements. Nesting one `<Pressable>` button inside another produced invalid `<button>`-inside-`<button>` DOM markup, triggered React DOM errors, and coupled card navigation with bookmark clicks.
- **Change made:** Refactored `ArticleCard.tsx` so the outer container is a `<View>`, and the article pressable and bookmark `<Pressable>` are siblings (reserving footer width with `paddingRight: MIN_TOUCH_TARGET + spacing.sm` and positioning the bookmark control absolutely in the bottom-right corner). Added a dedicated `jest-expo/web` project in `jest.config.js` and `__tests__/ArticleCard.web.test.tsx` to verify that no nested buttons exist (`container.querySelector('button button') === null`) and both click handlers fire independently.

### 3. Duplicate image URL normalization logic between `spaceNewsApi.ts` and `utils.ts`

- **Original AI output:** `src/features/articles/spaceNewsApi.ts` defined its own `normalizeArticleImageUrl` helper even though `src/features/articles/utils.ts` already exported `normalizeImageUrl`, and `normalizeImageUrl` did not trim whitespace before rewriting `http://` to `https://`.
- **Why it had to change:** Having two separate implementations risked inconsistent behavior between RTK Query `transformResponse` and the unit tests covering `normalizeImageUrl`.
- **Change made:** Removed `normalizeArticleImageUrl` from `spaceNewsApi.ts`, updated `normalizeImageUrl` in `utils.ts` to trim whitespace before protocol normalization, and imported `normalizeImageUrl` directly into `spaceNewsApi.ts`.

### 4. Inconsistent touch targets and unshared icon buttons in auth screens

- **Original AI output:** `LoginScreen.tsx` and `RegisterScreen.tsx` initially built the password-visibility toggles and registration back button with inline `<TouchableOpacity hitSlop={...}>` wrappers around `<Feather>` icons, and styled the footer navigation links (`Create one` and `Sign in`) using `hitSlop` without explicit minimum dimensions.
- **Why it had to change:** The codebase already provided a shared `IconButton` component (`src/components/IconButton.tsx`) enforcing `MIN_TOUCH_TARGET` (`48`) and accessibility defaults, and relying solely on `hitSlop` on the footer controls made touch-target compliance inconsistent with the rest of the app.
- **Change made:** Replaced the inline icon touchables with `IconButton` and added `footerButton` styles using `minWidth: MIN_TOUCH_TARGET` and `minHeight: MIN_TOUCH_TARGET` in both `LoginScreen.tsx` and `RegisterScreen.tsx`.

## Verification

Every AI-assisted change and manual correction was checked by running TypeScript type-checking (`npm run type-check`), ESLint (`npm run lint`), and the Jest native and web suites (`npm test`), alongside manual testing on Expo Go and Expo Web.
