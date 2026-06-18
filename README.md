# ZenTask — Advanced To-Do / Task Manager

A focused task manager for Android & iOS built with **React Native (Expo)**.
Add, edit, prioritize, and schedule tasks; everything syncs to the cloud and
keeps working offline. Built for the *Mobile Programming Languages* lab.

> **Author:** Yiğit Demir
> **Stack:** React Native · Expo · TypeScript · Expo Router · Zustand · Supabase

---

## ✨ Features

- Create, edit, complete, and delete tasks (full CRUD)
- Priorities (low / medium / high) and due dates with smart labels (Today, Tomorrow, Overdue)
- Filter by all / active / completed, with live progress stats
- Cloud sync + per-user data via **Supabase** (auth + Postgres + Row Level Security)
- Email/password **authentication** with auto-login and protected routes
- Works **offline** — cached tasks load instantly; tasks created offline sync when back online
- **Local notifications** as reminders for tasks with a due date
- **Swipe-to-delete** gestures, entry **animations**, and **haptic feedback**
- Upcoming **public holidays** pulled from a free external API to help plan around days off

---

## 📸 Screenshots

> Replace these with your own captures before submitting. Take 3–4 screenshots
> of the key screens (Login, Tasks list, Add task, Holidays) and, ideally, one
> short GIF of the main flow. Put them in `assets/screenshots/`.

| Login | Tasks | Add task | Holidays |
|-------|-------|----------|----------|
| _add image_ | _add image_ | _add image_ | _add image_ |

---

## 🛠 Tech stack

| Area | Choice |
|------|--------|
| Framework | React Native + Expo (SDK 52) |
| Language | TypeScript (strict) |
| Navigation | Expo Router (file-based) — tabs + stack + modal |
| State | Zustand (auth + tasks stores) |
| Backend | Supabase (Auth + Postgres + RLS) |
| Local storage | AsyncStorage (cache) + SecureStore (session/tokens) |
| Native | expo-notifications, expo-haptics, expo-secure-store |
| Animations / gestures | Reanimated 3 + Gesture Handler |
| External API | Nager.Date public holidays (no key needed) |
| Tests | Jest + React Native Testing Library |
| Quality | ESLint + Prettier |

---

## 🚀 Getting started

You'll need **Node.js 18+**, the **Expo Go** app on your phone (or an
Android/iOS emulator), and a free **Supabase** account.

### 1. Install dependencies

```bash
npm install
# Align native package versions with the installed Expo SDK:
npx expo install --fix
```

### 2. Set up Supabase (backend + auth)

1. Create a project at [supabase.com](https://supabase.com).
2. In the dashboard, open **SQL Editor**, paste the contents of
   [`supabase_setup.sql`](./supabase_setup.sql), and run it. This creates the
   `tasks` table and the Row Level Security policies.
3. Go to **Project Settings → API** and copy your **Project URL** and the
   **anon public** key.

### 3. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-PUBLIC-KEY
```

> `.env` is git-ignored — never commit your real keys.

### 4. Run the app

```bash
npx expo start
```

Scan the QR code with **Expo Go**, or press `a` (Android emulator) / `i` (iOS
simulator). Register an account, and you're in.

---

## 🧪 Tests & quality

```bash
npm test       # run the Jest test suite
npm run lint   # run ESLint
npm run format # format with Prettier
```

---

## 📦 Building an installable app (EAS Build)

```bash
npm install -g eas-cli   # if you don't have it
eas login
npx eas init             # links the project, fills extra.eas.projectId
eas build:configure
eas build --platform android --profile preview
```

The `preview` profile produces an installable **.apk**. When the build
finishes, EAS gives you a download link.

---

## 🗂 Project structure

```
zentask/
├── app/                      # Expo Router routes (screens)
│   ├── _layout.tsx           # root: providers, auth gate, error boundary
│   ├── (auth)/               # login + register (stack)
│   ├── (tabs)/               # Tasks · Holidays · Settings (tabs)
│   ├── task/[id].tsx         # task detail / edit (dynamic param)
│   └── modal/add-task.tsx    # add-task modal
├── src/
│   ├── components/           # reusable UI (TaskItem, TaskForm, …)
│   ├── store/                # Zustand stores (auth, tasks)
│   ├── services/             # supabase, taskService, holidays, storage, notifications
│   ├── hooks/                # useNetwork
│   ├── constants/            # theme + types
│   └── utils/                # pure helpers (dates, validation, task sorting)
├── __tests__/                # Jest + RNTL tests
├── assets/                   # icon, splash
├── supabase_setup.sql        # database schema + RLS
└── app.json / eas.json       # Expo + build config
```

---

## ✅ Criteria coverage

Base criteria 1–15 and all four extended criteria (A–D) are implemented.
See `CRITERIA.md` for a line-by-line map of where each one lives in the code.

---

## 📄 License

Coursework project — free to read and learn from.
