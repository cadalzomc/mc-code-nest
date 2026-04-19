# Dev Snippet Knowledge Base

A personal, keyboard-first developer snippet manager. React 19 + TypeScript + Tailwind + Zustand. Supabase for auth + storage.

## Features

- Email/password auth (Supabase)
- Snippets: title, description, code, tags, folders, favorites, copy counter
- Folder grouping (flat) with inline rename/delete
- Tag filter, full-text search across title/description/tags/code
- Light/dark theme (emerald-500 primary in both)
- Keyboard shortcuts: ⌘K search · ⌘N new · ⌘F favorites · ⌘B sidebar · ⌘⏎ copy

## Setup — Connect Supabase

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. **Auth → Providers** → enable **Email/Password**. (Optional: disable email confirmation for fast local testing.)
3. Copy `.env.example` to `.env.local` and fill in:
   ```
   VITE_SUPABASE_URL=your-project-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
4. Run the schema SQL below in the Supabase SQL editor.
5. Enable RLS on each table and apply the per-user policy shown.
6. Restart the dev server.

## Database Schema

```sql
-- folders
create table public.folders (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  name        text not null,
  created_at  timestamptz default now()
);

-- snippets
create table public.snippets (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  title       text not null,
  description text,
  code        text not null,
  tags        text[] default '{}',
  is_favorite boolean default false,
  copy_count  int default 0,
  folder_id   uuid references public.folders(id) on delete set null,
  created_at  timestamptz default now()
);

-- profiles
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  created_at  timestamptz default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end; $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
```

## Row Level Security

Enable RLS and apply ownership policies on every table:

```sql
alter table public.snippets enable row level security;
alter table public.folders  enable row level security;
alter table public.profiles enable row level security;

create policy "user owns rows" on public.snippets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "user owns rows" on public.folders
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "user owns profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
```

## Architecture

```
src/
  components/
    common/        shadcn-style primitives (button, input, dialog, …)
    shared/        feature components (sidebar, snippet, header, …)
    layouts/       page layouts
  pages/           Login, Index
  lib/
    supabase/      client
    services/      auth / snippet / folder / user
    stores/        zustand store
    models/        ISnippet, IFolder, IProfile
    zods/          validation schemas
    hooks/common/  useTheme, useKeyboardShortcuts
    utils/         cn, init-app-session
```

Conventions: arrow functions only · interfaces prefixed `I` · UI primitives only in `components/common/` · inline SVGs (no icon libraries).
