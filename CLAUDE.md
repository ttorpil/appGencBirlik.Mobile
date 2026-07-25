# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

React Native (0.85.3) app for Genç Birlik (gencbirlik.org.tr), a Turkish corporate/organization app. Displays news and announcements fetched from a public REST API, with Firebase Cloud Messaging push notifications. UI strings and content are in Turkish. Package/bundle ID: `org.gencbirlik.app`.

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

iOS native deps: `bundle install` once, then `bundle exec pod install` in `ios/` after any native dependency change.

### Wireless Android debugging helpers (package.json scripts)

`npm run wifi:setup` / `wifi:connect` / `wifi:disconnect` / `wifi:run` — connect to a device over adb at a hardcoded IP (`192.168.68.104`); `npm run wifi:reverse` sets up the Metro port reverse tunnel. Update the IP in package.json if the test device changes.

## Architecture

- **Entry point**: `index.js` → `App.tsx` (root component; no `src/App.tsx`, despite screens living under `src/`).
- **Navigation**: `@react-navigation` bottom tabs (`App.tsx`) with 4 tabs: Home, News, Announcements, Debug. News and Announcements are each a native-stack navigator (`NewsStackScreen`, `AnnouncementsStackScreen` in `App.tsx`) so their list screens can push into a shared `DetailScreen` for the detail view (`NewsDetail` / `AnnouncementDetail` routes, distinguished only by which stack they're pushed on — same component). Detail navigation targets are addressed cross-tab via `navigation.navigate('News', { screen: 'NewsDetail', params: { slug } })` from `HomeScreen`.
- **Data layer**: `src/services/api.ts` wraps a single axios client (`API_BASE_URL = https://public-api.gencbirlik.org.tr/api/public`). News vs. announcements are the same backend endpoint (`/corporatecontents/approved`) differentiated by `contentType` (0 = News, 1 = Announcement) — see `Article.contentType` in `src/types/index.ts`. Article detail is fetched by slug (`/corporatecontents/slug/:slug`), not by id; screens compute a slug client-side from the title if the API object lacks one (see `HomeScreen.handleNewsPress`/`handleAnnouncementPress` — fragile, matches only if the backend uses the same slugify logic).
- **Push notifications**: `@react-native-firebase/messaging`, wired through three cooperating modules:
  - `src/services/notificationService.ts` — FCM token lifecycle (fetch/store/refresh/unregister) and anonymous device registration against `/notifications/register-token` (`topic: 'news'`). Registration state is cached in AsyncStorage (`isAnonymouslyRegistered`) so it only calls the backend once per install.
  - `src/services/notificationHandlers.ts` — foreground/background/quit-state message handlers, shown as an `Alert` in foreground. Deep-linking from notification `data.type`/`data.id` into a specific screen is stubbed out (TODOs), not implemented.
  - `src/services/storageService.ts` — generic typed AsyncStorage wrapper; `notificationService.ts` mostly bypasses it and calls `AsyncStorage` directly (inconsistent, be aware when editing either).
  - Both `App.tsx`'s `useEffect` and `FIREBASE_SETUP.md`/`NOTIFICATION_SETUP.md` describe the intended init sequence: setup handlers → request permission → setup token-refresh listener → register token. Keep native Android/iOS config (AndroidManifest service name, GoogleService-Info.plist / google-services.json placement) in sync with `FIREBASE_SETUP.md` if changed.
- **Screens** (`src/screens/`) fetch their own data inline via `api.ts` and manage their own loading/error/refresh state — there is no shared data-fetching hook or global state store.
- **API response shape**: endpoints return `ApiResponse<T>` (`{ success, message, data, errorCode, timestamp }`); paginated list endpoints nest a `PaginatedResponse<T>` (`{ items, totalCount, pageNumber, pageSize, totalPages }`) inside `data`. Response unwrapping is done ad hoc per screen (see the defensive `Array.isArray`/`.items ||` checks in `HomeScreen.loadData`) rather than in `api.ts`.
- `src/utils/dateFormatter.ts` formats API dates for Turkish locale (`tr-TR`) display, with fallback parsing for several non-ISO date formats seen from the backend.

## Notes

- Path aliases are not configured; imports use relative paths (`../services/api`, etc.).
- Styling is plain `StyleSheet.create` per component/screen — no shared theme/design-token file yet; the recurring brand color is `#0066cc`.
