# AstroLog

AstroLog is a Space & Science app built with Expo SDK 58, React Native and strict TypeScript. Browse the 20 latest stories from the Spaceflight News API, bookmark an article and attach a personal note or photo. The **Profile** tab shows your activity and lets you switch between light and dark modes.

## Setup

- Use Node.js 22.13 or later in the 22.x series and npm. This project was checked with Node.js 22.21.1.
- For Android or iOS, use a version of Expo Go that supports SDK 58. The iOS Simulator requires macOS.
- Sign-in and article requests need an internet connection. No API key or environment file is required.

Run these commands from the project root.

```sh
npm ci
npm start
```

Scan the QR code with Expo Go. If the phone cannot reach Metro over the local network, try `npx expo start --tunnel`. You can also start directly with `npm run android`, `npm run ios` or `npm run web`.

**Demo login** — Use username `emilys` and password `emilyspass`. DummyJSON simulates registration. Only existing demo accounts can sign in.

## Personal notes and photos

1. Open an article in **Explore** (Home) and tap the bookmark. Saving the article unlocks the field note and photo controls on Details.
2. Tap **Add Field Note**, enter up to 500 characters and tap **Save Note**.
3. Tap **Take Photo** or **Choose Photo** to attach one image. If access is denied, use **Retry Permission** or **Open Settings** when offered.
4. Restart the app on Android or iOS. Open **Saved** (Favourites) and select the same article to see both attachments.

You can edit or delete the note independently of the photo. Removing the article from Saved also removes its note and attached photo from AstroLog.

### Storage and platform limits

Favourites, notes and the theme preference are local to the installation. **Demo accounts on the same installation share saved articles and attachments**, even after logout.

| Platform | Sign-in | Photos |
| --- | --- | --- |
| Android and iOS | SecureStore keeps tokens between launches. Restoring the profile requires a successful `/auth/me` request. | The app copies photos into its document directory so they survive restarts. |
| Web | Tokens stay in memory. Sign in again after a full reload. | The app keeps the selected URI without copying the file. Blob URLs may stop working after a reload. |

## Testing and quality checks

```sh
npm run type-check
npm run lint
npm test -- --runInBand
```

The last command runs Jest serially. If the login screen test exceeds Jest's five-second timeout, retry with `npm test -- --runInBand --testTimeout=30000`. This changes the timeout for that run only.

Use `npm test` for the default run, `npm test -- --watch` for watch mode or `npm test -- --coverage` for coverage.

Jest runs native suites with `jest-expo` and browser regression suites with `jest-expo/web` (jsdom). Shared native service mocks live in `jest.setup.js`; web tests render real React Native Web DOM elements to catch HTML nesting and interaction issues. Tests run locally without live API requests, real camera access, or device file operations.

| Suite | Behaviours checked |
| --- | --- |
| `__tests__/schemas.test.ts` | Valid and invalid login/registration data, trimming, field boundaries, email, password confirmation |
| `__tests__/favouritesSlice.test.ts` | Favourite toggles, duplicate saves, note/photo edits and independent removal, selectors, stored-data hydration and invalid entries |
| `__tests__/articleUtils.test.ts` | HTTP-to-HTTPS normalization, missing-image fallback, whitespace, publish-date formatting and invalid dates |
| `__tests__/favouritesServices.test.ts` | Permission outcomes, photo extensions, native photo-copy and deletion calls |
| `__tests__/auth.test.tsx` | Auth error messages, hydration state, token storage, failed-login feedback with a mocked response |
| `__tests__/App.test.tsx` | App render smoke test with mocked navigation |
| `__tests__/ArticleCard.web.test.tsx` | Valid HTML button nesting and independent navigation/bookmark clicks for saved and unsaved articles |

### Manual checks

- Follow the field note walkthrough on a phone. Replace the photo, delete the note and verify the photo remains. Check that removing a bookmark with attachments prompts for confirmation.
- Pull to refresh in Explore. Check loading, retry and missing-image states.
- Toggle **Dark Mode** in Profile, restart and verify the theme and user name. Tap **Log Out** and confirm the sign-in screen returns.

## Screenshots

| Login | Home (Explore) | Details |
| :---: | :---: | :---: |
| <a href="Screenshot_20261213_214320_Expo%20Go.jpg"><img src="Screenshot_20261213_214320_Expo%20Go.jpg" alt="AstroLog Login" width="160"></a> | <a href="Screenshot_20261213_214350_Expo%20Go.jpg"><img src="Screenshot_20261213_214350_Expo%20Go.jpg" alt="AstroLog Home (Explore)" width="160"></a> | <a href="Screenshot_20261213_214529_Expo%20Go.jpg"><img src="Screenshot_20261213_214529_Expo%20Go.jpg" alt="AstroLog Details" width="160"></a> |

| Saved | Personal notes and photos |
| :---: | :---: |
| <a href="Screenshot_20261213_214403_Expo%20Go.jpg"><img src="Screenshot_20261213_214403_Expo%20Go.jpg" alt="AstroLog Favourites (Saved)" width="160"></a> | <a href="Screenshot_20261213_214445_Expo%20Go.jpg"><img src="Screenshot_20261213_214445_Expo%20Go.jpg" alt="AstroLog Personal notes and photos" width="160"></a> |

## Architecture overview

```text
App.tsx                    Redux Provider, safe-area provider, themed status bar
src/
  app/                     Store, typed hooks, AsyncStorage helpers
  navigation/              Typed Auth stack, Main tabs, nested Home stack
  features/
    auth/                  Zod forms, auth API/slice, SecureStore service
    articles/              News API, feed/details screens, cards, URL/date utilities
    favourites/            Saved items slice, field notes, photo service, permissions
    profile/               User details, local activity counts, theme toggle, logout
  components/              Shared buttons, state views, screen wrapper
  theme/                   Light/dark tokens, theme slice, useTheme
__tests__/                 Jest unit and render tests
```

`RootNavigator` starts theme/favourites hydration and reads the native access token. An existing token triggers `/auth/me` while the startup loading view is visible; failure clears the tokens and returns to Login. Authenticated users see Explore, Saved and Profile tabs. Both Explore and Saved navigate to `ArticleDetails` with only `{articleId: number}`; Details fetches its own article through RTK Query.

The API modules call DummyJSON (`https://dummyjson.com`) and Spaceflight News v4 (`https://api.spaceflightnewsapi.net/v4`). News response transforms normalize image URLs before caching. Cards and Details also show placeholders for missing or failed images.

## State-management choice

RTK Query manages remote data through requests, caching, loading/error states, and refetching. It avoids duplicating network lifecycle state inside screen components. Redux slices track authentication/session status, saved articles with notes/photo metadata, and the theme preference. Typed hooks keep dispatch and selectors consistent across screens.

Listener middleware in `src/app/store.ts` writes favourites and theme changes through the AsyncStorage helpers. Startup thunks restore these values because each requires a one-time local read without an API cache. The listener also compares old and new photo references to delete detached native files. Auth tokens pass through `secureTokenService` and are never written to AsyncStorage.

## Key decisions

1. **Navigate with an article ID.** Details accepts only `{articleId: number}` and fetches through `useGetArticleByIdQuery`. This keeps route payloads small and makes Explore and Saved use the same details flow.
2. **Separate sensitive storage from local preferences.** Native access/refresh token strings live in SecureStore; AsyncStorage holds only favourites, notes/photo metadata, and theme. The profile is restored through `/auth/me` rather than persisting the whole auth response.
3. **Keep photo files outside picker cache and reducers.** The native photo service copies selections into `Paths.document/astrolog_photos/` using `Directory`/`File`. Redux stores only the permanent URI; listener middleware handles persistence and cleanup after photo replacement, removal, or unfavouriting.
