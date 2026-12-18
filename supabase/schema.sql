-- Run this in your Supabase project's SQL Editor to enable real-time sync
-- between the Emergency site and the Hospital site.

create table if not exists public.incidents (
  id text primary key,
  payload jsonb not null,
  created_at_ms bigint not null
);

alter table public.incidents enable row level security;

-- Demo policy: allow public read/write for hackathon prototype
create policy "Allow demo read"
  on public.incidents for select
  using (true);

create policy "Allow demo insert"
  on public.incidents for insert
  with check (true);

create policy "Allow demo update"
  on public.incidents for update
  using (true);

create policy "Allow demo delete"
  on public.incidents for delete
  using (true);

-- Enable Realtime on incidents table
alter publication supabase_realtime add table public.incidents;
