-- Run this once in your Supabase Dashboard -> SQL Editor -> New Query

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  order_no text default '',
  order_date text default '',
  name text not null,
  phone text not null,
  service text not null,
  event_date text default 'Flexible',
  notes text default '',
  status text not null default 'New',
  measurements jsonb not null default '{"top":{},"bottom":{}}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

alter table public.enquiries enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.enquiries to anon, authenticated;

-- Allow public website visitors to submit enquiries
create policy "Allow public enquiry insert"
  on public.enquiries
  for insert
  to anon
  with check (true);

-- Allow studio admin dashboard to read, update stages, and manage enquiries
-- Note: For production hardening, switch Admin login to Supabase Auth and restrict these to authenticated users.
create policy "Allow enquiry read"
  on public.enquiries
  for select
  to anon
  using (true);

create policy "Allow enquiry update"
  on public.enquiries
  for update
  to anon
  using (true)
  with check (true);

create policy "Allow enquiry delete"
  on public.enquiries
  for delete
  to anon
  using (true);
