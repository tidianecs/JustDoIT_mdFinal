-- table of tasks, one row per task
create table public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  done boolean not null default false,
  done_at timestamptz,
  created_at timestamptz not null default now()
);

-- table of profiles, one row per user (used later for the push token)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  push_token text,
  updated_at timestamptz not null default now()
);

-- turn on Row Level Security for both tables
alter table public.todos enable row level security;
alter table public.profiles enable row level security;

-- a user can only read their own tasks
create policy "Read own todos" on public.todos
  for select using (auth.uid() = user_id);

-- a user can only add tasks for themselves
create policy "Insert own todos" on public.todos
  for insert with check (auth.uid() = user_id);

-- a user can only update their own tasks
create policy "Update own todos" on public.todos
  for update using (auth.uid() = user_id);

-- a user can only delete their own tasks
create policy "Delete own todos" on public.todos
  for delete using (auth.uid() = user_id);

-- a user can only read their own profile
create policy "Read own profile" on public.profiles
  for select using (auth.uid() = id);

-- a user can only create their own profile
create policy "Insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- a user can only update their own profile
create policy "Update own profile" on public.profiles
  for update using (auth.uid() = id);