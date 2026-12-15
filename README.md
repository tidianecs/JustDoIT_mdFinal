# JustDoIt

JustDoIt is a simple to-do app for Android and iOS. Every time you complete a task, a green square fills in on your streak grid, just like the contributions grid on GitHub. The goal is to stay motivated and not break your streak.

This is our final project for the Mobile Development class at DAUST.

**Student:** Cheikh Ahmed Tidiane Cisse (Ditix)

---

## Features

- **Sign up / sign in** with email and password
- **Today tab:** add tasks, check them, delete them, see the progress of the day
- **Streak tab:**
  - GitHub-like grid of the last 16 weeks (more tasks = darker green)
  - current streak, best streak, tasks done and active days
  - tap a square to see how many tasks were done that day
  - share your streak with a link that opens the app (`justdoit://streak`)
- **Profile tab:**
  - profile photo from the gallery or the camera
  - daily reminder (push notification in the evening if you did no task today)
  - "Send test reminder" button to receive a real push in about 10 seconds
  - dark mode switch (the choice is saved)
  - sign out
- Pull to refresh, loading and error states with a "Try again" button
- Vibrations (haptics) when you complete a task

## How the project meets the requirements

| Requirement | What we did |
|---|---|
| Authentication and authorization | Supabase Auth (email + password). Row Level Security (RLS) in the database: each user can only read and change their own tasks. The app redirects to the login screen when you are not signed in. |
| Backend | Supabase: Postgres database, Auth and an Edge Function |
| Remote push notifications | Expo Push Notifications + Firebase Cloud Messaging (Android). The server (Edge Function) sends the reminder, called by a daily cron job. |
| Device feature | Camera and photo gallery (expo-image-picker), file system (expo-file-system), haptics (expo-haptics) |
| Development build + Firebase App Distribution | Built with EAS (`development` and `preview` profiles) and shared with Firebase App Distribution |
| Context API and custom hooks | `AuthContext` / `useAuth`, `TodosContext` / `useTodos` (with `useReducer`), `ThemeContext` / `useTheme`, `useStreak` |
| Bonus | Dark mode, deep link and share, web version, test reminder button |

## Tech stack

- React Native with **Expo** (SDK 58) and **TypeScript**
- **Expo Router** (file-based navigation, tabs)
- **Supabase** (database, auth, Edge Function, cron)
- **Expo Notifications** + **Firebase Cloud Messaging**
- **EAS Build** and **Firebase App Distribution**
- AsyncStorage (session, theme and photo path saved on the phone)

## Architecture

### Folders

```text
JustDoIt/
├── src/
│   ├── app/                    # screens (Expo Router: one file = one screen)
│   │   ├── _layout.tsx         # root: ThemeProvider + AuthProvider, notifications
│   │   ├── (auth)/             # screens for users not signed in
│   │   │   ├── _layout.tsx     # if signed in -> go to the tabs
│   │   │   ├── login.tsx
│   │   │   └── signup.tsx
│   │   └── (tabs)/             # screens for signed in users
│   │       ├── _layout.tsx     # if not signed in -> go to login, TodosProvider, tab bar
│   │       ├── index.tsx       # Today
│   │       ├── streak.tsx      # Streak grid and stats
│   │       └── profile.tsx     # Photo, reminder, dark mode, sign out
│   ├── components/             # small reusable UI pieces
│   │   ├── TaskRow.tsx
│   │   ├── StreakGrid.tsx
│   │   └── FormField.tsx
│   ├── context/                # global state (Context API)
│   │   ├── AuthContext.tsx
│   │   ├── TodosContext.tsx
│   │   └── ThemeContext.tsx
│   ├── hooks/
│   │   └── useStreak.ts        # computes the grid and the streaks from the tasks
│   └── lib/                    # helpers
│       ├── supabase.ts         # Supabase client
│       ├── notifications.ts    # permission, push token, Android channel
│       ├── colors.ts           # light and dark colors
│       ├── dates.ts
│       └── types.ts
├── supabase/
│   ├── schema.sql              # tables and RLS policies
│   └── functions/send-reminder/index.ts   # server that sends the pushes
├── app.json                    # Expo config (name, scheme, plugins, permissions)
├── eas.json                    # build profiles
└── google-services.json        # Firebase config for Android push
```

### How the pieces work together

```text
ThemeProvider          -> colors for every screen (light / dark)
 └── AuthProvider      -> session (signed in or not)
      ├── (auth)       -> login, signup
      └── (tabs)
           └── TodosProvider  -> the list of tasks, loaded from Supabase
                ├── Today     -> useTodos()
                ├── Streak    -> useTodos() + useStreak()
                └── Profile   -> useAuth() + useTheme()
```

- **AuthContext** keeps the Supabase session. The layouts use it to redirect: no session goes to `/login`, a session goes to the tabs.
- **TodosContext** loads the tasks once and keeps them in a `useReducer`. Today and Streak share the same list, so checking a task updates the grid right away.
- **useStreak** is a custom hook. It uses `useMemo` to compute the grid, the current streak and the best streak only when the tasks change.
- **ThemeContext** gives the right colors. Every screen sets its colors inline from `useTheme()`, so the whole app changes when you switch the theme.

### Database (Supabase)

**todos**

| Column | Type | Note |
|---|---|---|
| id | uuid | primary key |
| user_id | uuid | owner, default `auth.uid()` |
| title | text | |
| done | boolean | default false |
| done_at | timestamptz | when the task was completed (used for the grid) |
| created_at | timestamptz | default now() |

**profiles**

| Column | Type | Note |
|---|---|---|
| id | uuid | same id as the user |
| push_token | text | Expo push token, null when the reminder is off |
| updated_at | timestamptz | |

RLS is enabled on both tables, so a user can only see and change their own rows.

### Push notification flow

```text
Cron job (every day 19:00)  ─┐
                             ├─> Edge Function "send-reminder" ─> Expo Push API ─> FCM ─> phone
"Send test reminder" button ─┘     (reads profiles and todos)
```

1. When the user turns on the reminder, the app asks for permission (in context, not at launch) and saves the Expo push token in `profiles`.
2. Every evening the cron job calls the Edge Function in `daily` mode. It only sends a push to users who did not complete any task today.
3. The test button calls the same function in `test` mode. It only sends to the signed-in user.
4. Tapping the notification opens the Today tab.
5. If Expo answers `DeviceNotRegistered` (app uninstalled), the server deletes that token.

The Supabase secret key is only used inside the Edge Function, never in the app.

## Run the project

### 1. Install

```bash
git clone <this-repo-url>
cd JustDoIt
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` and fill it with your Supabase values (Project Settings > API):

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
```

### 3. Database

In Supabase, open the **SQL Editor** and run `supabase/schema.sql`.

In **Authentication > Providers > Email**, turn off "Confirm email".

### 4. Start

```bash
npx expo start --tunnel --go
```

- **Phone:** scan the QR code with Expo Go.
- **Web:** open http://localhost:8081

Push notifications only work on a real phone, not on the web.

### 5. Edge Function and cron (for the reminder)

1. Create the function `send-reminder` in **Edge Functions** with the code of `supabase/functions/send-reminder/index.ts`, and turn off "Verify JWT".
2. Add the secret `CRON_SECRET` (any long text).
3. In **Integrations > Cron**, create a job every day at `0 19 * * *` that calls the function with the header `x-cron-secret` and the body `{ "mode": "daily" }`.

## Builds

```bash
eas build --profile development --platform android   # development build (needs the dev server)
eas build --profile preview --platform android       # APK that works alone
```

Both APKs are shared with **Firebase App Distribution**. The preview build is the one to install to try the app.

## Screenshots

| Login | Today | Streak | Profile |
|---|---|---|---|
| ![Login](screenshots/login.png) | ![Today](screenshots/today.png) | ![Streak](screenshots/streak.png) | ![Profile](screenshots/profile.png) |

## What I learned

- How to organize an app with Expo Router, route groups and redirects
- How to share state with the Context API and write custom hooks
- How to use Supabase with Row Level Security
- How remote push notifications really work (token, server, Expo, FCM)
- How to make development and preview builds with EAS and share them with Firebase
