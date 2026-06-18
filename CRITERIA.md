# Criteria coverage map

Where each grading criterion is implemented, so you can point to it during the
defense.

## Base criteria (grade 4.0)

| # | Criterion | Where in the code |
|---|-----------|-------------------|
| 1 | Architecture | Feature-folder layout under `src/` (components / store / services / hooks / constants / utils); UI never calls Supabase directly — it goes through `services/` and Zustand `store/`. |
| 2 | Screen sizes & orientation | Flexbox + `flex`, percentages, and `useWindowDimensions()` in `app/(tabs)/index.tsx` (FAB position scales with width). Portrait locked in `app.json`. |
| 3 | Code quality | `.eslintrc.js`, `.prettierrc`, TypeScript strict mode, small files, consistent naming. |
| 4 | Tests | `__tests__/` — date utils, validation, task sorting/filtering/stats, plus component & form-behavior tests (~20 cases). |
| 5 | Documentation | `README.md` (setup, stack, structure, screenshots) + this file. Comments explain *why*, not *what*. |
| 6 | Native features | `services/notifications.ts` (local notifications + permission handling), `services/storage.ts` (AsyncStorage), `services/supabase.ts` (SecureStore), `expo-haptics` in `TaskItem`/`settings`. |
| 7 | Async operations | try/catch/finally with loading/error/success in `store/taskStore.ts`, `store/authStore.ts`, and the holidays screen. `useEffect` never made async directly. |
| 8 | Navigation | Expo Router: **tabs** `(tabs)/_layout.tsx`, **stack** root + `(auth)`, **modal** `modal/add-task.tsx`, dynamic param `task/[id].tsx` via `useLocalSearchParams`. |
| 9 | Performance | `FlatList` with `keyExtractor` (real IDs), `initialNumToRender`, `removeClippedSubviews`; `TaskItem` wrapped in `React.memo`; handlers wrapped in `useCallback`; derived data in `useMemo`. |
| 10 | Style / UI/UX | Single design system in `constants/theme.ts` used everywhere; `Pressable` press feedback; consistent spacing. |
| 11 | State management | Zustand stores (`authStore`, `taskStore`); local UI state stays in `useState`. Justification in code comments. |
| 12 | Error handling | Level 1 try/catch everywhere; Level 2 `components/ErrorBoundary.tsx`; Level 3 connectivity via `hooks/useNetwork.ts` + NetInfo, with friendly messages. |
| 13 | Offline mode | Cache-first load in `taskStore.load()` using `services/storage.ts`; offline banner on the tasks screen. |
| 14 | Security | Tokens in SecureStore (not AsyncStorage); keys via `EXPO_PUBLIC_*` env vars + `.gitignore`; input validation in `utils/validation.ts`; HTTPS-only endpoints; Supabase RLS in `supabase_setup.sql`. |
| 15 | Deployment | `eas.json` with a `preview` (APK) profile; configured `app.json` (name, bundle IDs, icon, splash); steps in README. |

## Extended criteria (grades 4.5–6.0)

| Letter | Criterion | Where in the code |
|--------|-----------|-------------------|
| A | Backend + database | Supabase Postgres; CRUD in `services/taskService.ts`; data persists across reinstall (lives in the cloud, keyed to the user). |
| B | Auth & authorization | Email/password in `store/authStore.ts`; auto-login via persisted session; protected routes in `app/_layout.tsx`; per-user data enforced by RLS. |
| C | External API | `services/holidayService.ts` (Nager.Date) feeding the Holidays tab; handles loading/error and HTTP 429. |
| D | Advanced UX (2+) | Swipe-to-delete **gesture** + entry **animation** in `TaskItem.tsx`; **haptics** on complete/delete/save; **offline sync** queue in `taskStore` + `storage.ts`. That's four of the four sub-options. |

## Talking points for the defense

- **Why Zustand over Redux/Context?** Small number of global slices; Zustand
  avoids Context's "re-render everything" problem and Redux's boilerplate.
- **Why cache-first?** The UI shows saved data immediately, so the app feels
  instant and survives going offline.
- **Why SecureStore for the session?** Tokens are sensitive; AsyncStorage is
  readable on a rooted device, SecureStore uses Keychain/Keystore.
- **Why public holidays as the API?** It's integral to a planner — users plan
  tasks around days off — not a checkbox feature.
