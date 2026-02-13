-- ============================
-- DEVICE LOGS TABLE
-- ============================

create table if not exists public.device_logs (
  id uuid primary key default gen_random_uuid(),

  -- Reference to authenticated user
  user_id uuid not null references auth.users(id) on delete cascade,

  -- Locker status (e.g., 'open', 'closed')
  locker_status text not null,

  -- When the locker was opened/closed
  open_at timestamptz,

  -- When this log was created
  created_at timestamptz default now()
);

-- ============================
-- ENABLE RLS
-- ============================

alter table public.device_logs enable row level security;

-- Drop existing policies if they exist
drop policy if exists "DeviceLogs: insert own logs" on public.device_logs;
drop policy if exists "DeviceLogs: select own logs" on public.device_logs;
drop policy if exists "DeviceLogs: update own logs" on public.device_logs;
drop policy if exists "DeviceLogs: delete own logs" on public.device_logs;

-- INSERT policy
create policy "DeviceLogs: insert own logs"
on public.device_logs
for insert
to authenticated
with check (
  user_id = auth.uid()
);

-- SELECT policy
create policy "DeviceLogs: select own logs"
on public.device_logs
for select
to authenticated
using (
  user_id = auth.uid()
);

-- UPDATE policy
create policy "DeviceLogs: update own logs"
on public.device_logs
for update
to authenticated
using (
  user_id = auth.uid()
)
with check (
  user_id = auth.uid()
);

-- DELETE policy
create policy "DeviceLogs: delete own logs"
on public.device_logs
for delete
to authenticated
using (
  user_id = auth.uid()
);

-- Performance index
create index if not exists idx_device_logs_user_id
on public.device_logs(user_id);