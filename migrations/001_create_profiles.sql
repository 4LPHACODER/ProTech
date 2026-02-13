-- Create canonical profiles table linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  username text,
  status text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

-- Drop existing policies (idempotent)
drop policy if exists "Profiles: insert own profile" on public.profiles;
drop policy if exists "Profiles: select own profile" on public.profiles;
drop policy if exists "Profiles: update own profile" on public.profiles;
drop policy if exists "Profiles: delete own profile" on public.profiles;

-- INSERT policy: must use WITH CHECK; compare new row id to auth.uid() (wrapped in SELECT and cast to uuid)
create policy "Profiles: insert own profile" on public.profiles
  for insert
  to authenticated
  with check (
    id = (SELECT auth.uid())::uuid
  );

-- SELECT policy: use USING to filter visible rows
create policy "Profiles: select own profile" on public.profiles
  for select
  to authenticated
  using (
    id = (SELECT auth.uid())::uuid
  );

-- UPDATE: use USING to allow seeing the row, and WITH CHECK to validate updated row
create policy "Profiles: update own profile" on public.profiles
  for update
  to authenticated
  using (
    id = (SELECT auth.uid())::uuid
  )
  with check (
    id = (SELECT auth.uid())::uuid
  );

-- DELETE: restrict deletes to row owner
create policy "Profiles: delete own profile" on public.profiles
  for delete
  to authenticated
  using (
    id = (SELECT auth.uid())::uuid
  );

-- Helpful index for username lookups (case-insensitive, unique when present)
create unique index if not exists idx_profiles_username_lower on public.profiles ((lower(username))) where username is not null;