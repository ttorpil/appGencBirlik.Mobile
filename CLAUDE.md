# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

React Native (0.85.3) app for Genç Birlik (gencbirlik.org.tr), a Turkish corporate/organization app. Displays news and announcements fetched from a public REST API, with Firebase Cloud Messaging push notifications. UI strings and content are in Turkish. Package/bundle ID: `org.gencbirlik.app` on both Android (`applicationId` + `namespace`) and iOS — must match `android/app/google-services.json` / `ios/gencbirlik_app/GoogleService-Info.plist`. (The JS registry name in `app.json`/`MainActivity.getMainComponentName` is still `gencbirlik_app`; that is unrelated.)

## Commands

```sh
npm start                  # Start Metro bundler
npm run android            # Build & run on Android
npm run ios                # Build & run on iOS
npm run lint                # ESLint (@react-native config)
npm test                    # Jest, single run
npx jest __tests__/App.test.tsx   # Run a single test file
npx jest -t "test name"     # Run tests matching a name
```

Requires Node >= 22.11 (`.nvmrc`). On this Windows machine `NoDefaultCurrentDirectoryInExePath=1` is set, which makes `npm run android` fail with "'gradlew.bat' is not recognized"; either unset it or build directly with `cd android && .\gradlew.bat app:installDebug`.

Release signing: `android/app/build.gradle` reads `android/keystore.properties` (storeFile/storePassword/keyAlias/keyPassword) and signs release builds with `android/app/release.keystore`. Both are git-ignored and must be backed up out of band; if missing, release falls back to the debug key with a warning (not uploadable to Play Store).

iOS native deps: `bundle install` once, then `bundle exec pod install` in `ios/` after any native dependency change.

### Wireless Android debugging helpers (package.json scripts)

`npm run wifi:setup` / `wifi:connect` / `wifi:disconnect` / `wifi:run` — connect to a device over adb at a hardcoded IP (`192.168.68.104`); `npm run wifi:reverse` sets up the Metro port reverse tunnel. Update the IP in package.json if the test device changes.

## Architecture

- **Entry point**: `index.js` → `App.tsx` (root component; no `src/App.tsx`, despite screens living under `src/`).
- **Navigation**: `@react-navigation` v6 bottom tabs (`App.tsx`) with 5 tabs — Home, News, Announcements, Branches, Corporate — each wrapping its own native-stack (navy header, white logo title from `Logo variant="light"`). News/Announcements stacks push the shared `DetailScreen` (`NewsDetail` / `AnnouncementDetail`); Corporate pushes `StaticPageScreen`. Cross-tab navigation and banner `targetUrl` handling (`/haber/:slug`, `/duyuru/:slug`, `/subeler`, …) live in `src/navigation/links.ts` — use `openArticle`/`openSitePath` rather than hand-rolling `navigate('News', { screen, params })`.
- **Data layer**: `src/services/api.ts` wraps a single axios client (`API_BASE_URL = https://public-api.gencbirlik.org.tr/api/public`). News vs. announcements are the same backend endpoint (`/corporatecontents/approved`) differentiated by `contentType` (0 = News, 1 = Announcement) — see `Article.contentType` in `src/types/index.ts`. Article detail is fetched by slug (`/corporatecontents/slug/:slug`), not by id; list items carry `slug`, and items without one are not navigable.
- **Push notifications**: `@react-native-firebase/messaging`, wired through three cooperating modules:
  - `src/services/notificationService.ts` — FCM token lifecycle (fetch/store/refresh/unregister) and anonymous device registration against `/notifications/register-token` (`topic: 'news'`). Registration state is cached in AsyncStorage (`isAnonymouslyRegistered`) so it only calls the backend once per install. Separately, `subscribeToTopics()` subscribes to the FCM topic `NOTIFICATION_TOPIC` (`news`) on every launch — the panel's "Toplu Bildirim" sends to that topic, while "Kişisel Bildirim" targets the registered token.
  - `index.js` registers `setBackgroundMessageHandler` at module top level (Firebase requires this outside React).
  - `src/services/notificationHandlers.ts` — foreground/opened-from-background/quit-state message handlers, shown as an `Alert` in foreground. Tapping a notification deep-links via `notificationTarget(data)` → `openSitePath` on the global `navigationRef` (`src/navigation/navigationRef.ts`; actions queue until `NavigationContainer.onReady`). Backend contract: `data.url` = site path (`/haber/<slug>`, `/duyuru/<slug>`, `/haberler`, …) or `data.type` (`news|haber|announcement|duyuru`) + `data.slug`. Foreground messages show an Alert with an "Aç" button when a target exists.
  - `src/services/storageService.ts` — generic typed AsyncStorage wrapper; `notificationService.ts` mostly bypasses it and calls `AsyncStorage` directly (inconsistent, be aware when editing either).
  - Both `App.tsx`'s `useEffect` and `FIREBASE_SETUP.md`/`NOTIFICATION_SETUP.md` describe the intended init sequence: setup handlers → request permission → setup token-refresh listener → register token. Keep native Android/iOS config (AndroidManifest service name, GoogleService-Info.plist / google-services.json placement) in sync with `FIREBASE_SETUP.md` if changed.
- **Screens** (`src/screens/`) fetch data via `useApi` / `usePaginated` (`src/hooks/useApi.ts`), which own loading/refresh/error state; unwrap responses with `unwrap()` from `api.ts`. `ArticleListScreen` serves both News (single-column cards) and Announcements (2-column poster grid). Site contact/social info comes from `/ApplicationSettings/*` through `src/services/siteSettings.ts` (cached, with hardcoded fallbacks). Static pages (`hakkimizda`, `komisyonlar`) come from `/staticpages/slug/:slug`. Board members come from `/Departments/:slug` (`yonetim-kurulu`) via `DepartmentScreen` (members without an uploaded photo get the backend default image; initials avatar only when the URL is missing or fails to load).
- **HTML content**: article/static-page bodies are Quill HTML, rendered natively by `src/components/HtmlContent.tsx` (small in-house parser; no WebView/render-html dependency). Extend it there if new tags show up.
- **API response shape**: endpoints return `ApiResponse<T>` (`{ success, message, data, errorCode, timestamp }`); paginated list endpoints nest a `PaginatedResponse<T>` (`{ items, totalCount, pageNumber, pageSize, totalPages }`) inside `data`. Use `unwrap()` (throws on `success: false`).
- `src/utils/dateFormatter.ts` formats API dates for Turkish locale (`tr-TR`) display, with fallback parsing for several non-ISO date formats seen from the backend.

## Notes

- Path aliases are not configured; imports use relative paths (`../services/api`, etc.).
- Styling: `StyleSheet.create` per component, with shared tokens in `src/theme.ts` mirroring gencbirlik.org.tr (navy `#1D2B64`, gold `#FFC107`). Use the tokens rather than literal colors.
- Jest: `jest.setup.js` mocks Firebase messaging, AsyncStorage, device-info and axios; `transformIgnorePatterns` in `jest.config.js` must list any new ESM-only RN packages.
