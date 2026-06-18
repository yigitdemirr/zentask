# ZenTask — Advanced To-Do / Task Manager

A focused task manager for Android & iOS built with **React Native (Expo)**.
Add, edit, prioritize, and schedule tasks; everything syncs to the cloud and
keeps working offline. Built for the *Mobile Programming Languages* lab.

> **Author:** Yiğit Demir 56442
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



| Tasks | Add task | Holidays |
|-------|----------|----------|
 | <img width="603" height="1311" alt="IMG_8236" src="https://github.com/user-attachments/assets/85c8aba8-cbe4-40f2-8ed2-f0fce3f68734" /> | <img width="603" height="1311" alt="IMG_8235" src="https://github.com/user-attachments/assets/b1900f2d-a837-41b4-89fb-d17f5aab1cdb" /> | <img width="603" height="1311" alt="IMG_8237" src="https://github.com/user-attachments/assets/0972c87f-de18-4be2-8a6e-f5988a39275b" />
 |

---

## 🛠 Tech stack

| Area | Choice |
|------|--------|
| Framework | React Native + Expo (SDK 54) |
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


## 📄 License

Coursework project — free to read and learn from.
