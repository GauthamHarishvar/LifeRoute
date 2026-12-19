-- Run this in your Supabase project's SQL Editor to enable real-time sync
-- of both incidents and hospital trauma bay counts between the two Vercel sites.

create table if not exists public.incidents (
  id text primary key,
  payload jsonb not null,
  created_at_ms bigint not null
);

create table if not exists public.hospitals (
  id text primary key,
  payload jsonb not null
);

-- Grant table permissions to anon/authenticated roles for browser access
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.incidents to anon, authenticated;
grant select, insert, update, delete on table public.hospitals to anon, authenticated;

alter table public.incidents enable row level security;
alter table public.hospitals enable row level security;

-- Prototype policies: allow public read/write
drop policy if exists "Allow read incidents" on public.incidents;
drop policy if exists "Allow insert incidents" on public.incidents;
drop policy if exists "Allow update incidents" on public.incidents;
drop policy if exists "Allow delete incidents" on public.incidents;

create policy "Allow read incidents" on public.incidents for select using (true);
create policy "Allow insert incidents" on public.incidents for insert with check (true);
create policy "Allow update incidents" on public.incidents for update using (true);
create policy "Allow delete incidents" on public.incidents for delete using (true);

drop policy if exists "Allow read hospitals" on public.hospitals;
drop policy if exists "Allow insert hospitals" on public.hospitals;
drop policy if exists "Allow update hospitals" on public.hospitals;
drop policy if exists "Allow delete hospitals" on public.hospitals;

create policy "Allow read hospitals" on public.hospitals for select using (true);
create policy "Allow insert hospitals" on public.hospitals for insert with check (true);
create policy "Allow update hospitals" on public.hospitals for update using (true);
create policy "Allow delete hospitals" on public.hospitals for delete using (true);

-- Enable Realtime on both tables (ignore error if already added)
do $$
begin
  alter publication supabase_realtime add table public.incidents;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.hospitals;
exception when duplicate_object then null;
end $$;
