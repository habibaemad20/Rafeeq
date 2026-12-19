<div align="center">

<img src="docs/banner.svg" alt="Rafeeq: make your next step clear" width="100%" />

# Rafeeq · رفيق

### *Make your next step clear.* — خلّي خطوتك الجاية واضحة.

A calm, multilingual project & task manager, with a little mascot who walks beside you.

**[Live demo](https://rafeeq-q1ynonbqs-habibaemad20.vercel.app/)** · **[Source](https://github.com/habibaemad20/Rafeeq)** · **[Say hi on LinkedIn](https://www.linkedin.com/in/habiba-emad-0a6505357/)**

![React](https://img.shields.io/badge/React-20232a?style=for-the-badge&logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-0f172a?style=for-the-badge&logo=tailwindcss&logoColor=38bdf8)
![Supabase](https://img.shields.io/badge/Supabase-1c1c1c?style=for-the-badge&logo=supabase&logoColor=3ecf8e)
![Vite](https://img.shields.io/badge/Vite-646cff?style=for-the-badge&logo=vite&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

---

## The idea

Most task apps pile more on your screen. Rafeeq does the opposite: it ranks your open tasks by overdue status, priority, progress and deadline, then puts **one** next step in front of you. You tap *Start* or *Done* without opening anything else, and a quick-add box lets you capture a thought with a single Enter, even before you create a project. That makes it friendly for students who just want a to-do list.

## Meet Rafeeq

Rafeeq is the app's companion, drawn entirely in SVG and animated with CSS.

| Mood | When you see it | What it does |
|---|---|---|
| Calm | Everything is fine | Eyes follow your cursor, blinks, sprout sways |
| Happy | You finished something | Smiling eyes, waving arms, jumps with sparkles when you click |
| Worried | You have overdue tasks | Slanted brows and a sweat drop |

On screens wider than 640px he also **walks along the bottom of the page**, runs over to the confetti when you complete a task, and shares a tip now and then. You can switch him off in Settings, and he stays still if your device asks for reduced motion.

## Features

| Area | What you get |
|---|---|
| **Accounts** | Email sign-up, login, password reset (Supabase Auth), account deletion |
| **Dashboard** | "Next step" card, quick add, weekly completion chart, task status ring, project progress, due soon |
| **Projects** | Create, edit, delete, colors, progress bars |
| **Kanban** | Drag & drop between *To do / In progress / Done*, move buttons for touch screens, priority filter |
| **Tasks** | Filter by status, priority, project, date or overdue, pagination, tasks without a project (Inbox) |
| **Focus timer** | Any duration (hours + minutes), keeps running across pages and refreshes, sound alert, daily streak |
| **Languages** | Arabic (RTL), English, French, Spanish, instant switching |
| **Themes** | Light, dark, or follow the system |
| **Extras** | `Ctrl + K` search, notification bell, collapsible sidebar, toasts, confetti, JSON export / import |

## Try it in 60 seconds

1. Open the [demo](https://rafeeq-q1ynonbqs-habibaemad20.vercel.app/) and play with **"Try Rafeeq now"** on the landing page. No account needed.
2. Sign up and drag a card into *Done* to see the confetti and Rafeeq running over.
3. In **Settings**, set a 1h 30m focus session and switch language or theme.

## Under the hood

- **Auth and data:** Supabase Auth with Postgres tables protected by Row Level Security (`auth.uid() = user_id`), so every user only ever sees their own rows. Account deletion runs through a `security definer` function.
- **Optimistic UI:** changes appear instantly, then sync in the background and re-fetch if something fails.
- **i18n:** typed dictionary keys, four languages, English fallback, RTL through `dir`, dates via `Intl.DateTimeFormat`.
- **Theming:** design tokens as CSS variables with Tailwind v4 `@theme`, persisted choice and no flash on load.
- **Accessibility:** keyboard shortcuts, visible focus states, ARIA labels and pressed states, `Esc` closes dialogs, `prefers-reduced-motion` respected.
- **Timer:** based on real timestamps rather than a ticking counter, so it does not drift and survives navigation.

## Tech stack

| Layer | Tools |
|---|---|
| UI | React, TypeScript, Tailwind CSS v4, lucide-react |
| Routing and charts | React Router, Recharts |
| Backend | Supabase (Auth + Postgres + RLS) |
| Tooling and hosting | Vite, Oxlint, Vercel |

## Run it locally

```bash
git clone https://github.com/habibaemad20/Rafeeq.git
cd Rafeeq
npm install
```

Create a `.env` file in the project root:

```bash
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-PUBLISHABLE-KEY
```

Then run the SQL below in the Supabase SQL Editor and start the app:

```bash
npm run dev
```

<details>
<summary><b>Database schema (SQL)</b></summary>

```sql
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  description text not null default '',
  color text not null default '#ffa69e',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  title text not null,
  status smallint not null default 0 check (status in (0, 1, 2)),
  priority smallint not null default 1 check (priority in (0, 1, 2)),
  due date,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

alter table public.projects enable row level security;
alter table public.tasks enable row level security;

create policy "own projects" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own tasks" on public.tasks
  for all
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and (
      project_id is null
      or exists (select 1 from public.projects p where p.id = project_id and p.user_id = auth.uid())
    )
  );

create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
```

</details>

## Project structure

```text
src/
  components/   Companion, Roamer, FocusTimer, Sidebar, Topbar, dialogs...
  contexts/     app data (Supabase), toasts
  i18n/         dictionaries (ar, en, fr, es) and language provider
  layouts/      app shell
  lib/          Supabase client, utils, confetti, focus stats, preferences
  pages/        Landing, Login, Signup, Dashboard, Projects, Tasks, Settings
  theme/        light / dark / system provider
  types/
```

## Roadmap

- [x] Auth, projects, Kanban, tasks, dashboard
- [x] Four languages, three theme modes
- [x] Focus timer with streak, roaming mascot
- [x] Tasks without a project (Inbox)
- [ ] Sync the focus streak to the account
- [ ] Dedicated Inbox board
- [ ] Shared workspaces and comments
- [ ] Installable PWA
- [ ] Automated tests

## A note

Rafeeq is a portfolio project. Please don't store sensitive information in the demo.

## Author

**Habiba Emad**, frontend developer.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Habiba_Emad-0a66c2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/habiba-emad-0a6505357/)
[![GitHub](https://img.shields.io/badge/GitHub-habibaemad20-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/habibaemad20)

