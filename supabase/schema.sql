-- Cornwall Cat Care: two new tables in the Hybrid OS Supabase project.
-- Everything is prefixed ccc_ and touches no existing HybridOne table, function or auth setting.
begin;

create table public.ccc_day_status (
  day date primary key,
  status text not null check (status in ('available','limited','full')),
  updated_at timestamptz not null default now()
);

create table public.ccc_bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','accepted','declined','cancelled')),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  phone text check (char_length(phone) <= 40),
  postcode text not null check (char_length(postcode) between 2 and 12),
  service text not null check (service in ('single','two','extended')),
  start_date date not null,
  end_date date not null,
  cats text not null default '2' check (cats in ('1','2','3','4','5','6+')),
  cat_names text check (char_length(cat_names) <= 300),
  notes text check (char_length(notes) <= 3000),
  meet boolean not null default true,
  estimate text check (char_length(estimate) <= 200),
  check (end_date >= start_date),
  check (end_date - start_date <= 92)
);
create index ccc_bookings_status_idx on public.ccc_bookings (status, start_date);

alter table public.ccc_day_status enable row level security;
alter table public.ccc_bookings enable row level security;

-- Website visitors: can read the calendar and create a new booking request. Nothing else.
-- Allana's admin page goes through a server function on Vercel, so no logged-in user policies are needed.
create policy ccc_day_public_read on public.ccc_day_status for select to anon using (true);
create policy ccc_booking_public_create on public.ccc_bookings for insert to anon
  with check (status = 'new' and start_date >= current_date - 1);

revoke all on public.ccc_day_status, public.ccc_bookings from anon, authenticated;
grant select on public.ccc_day_status to anon;
grant insert (name, email, phone, postcode, service, start_date, end_date, cats, cat_names, notes, meet, estimate)
  on public.ccc_bookings to anon;

-- December 2026, copied from the published calendar
insert into public.ccc_day_status (day, status)
select make_date(2026,12,d), s from (values
  (7,'available'),(9,'available'),(15,'available'),(16,'available'),(17,'available'),(18,'available'),(19,'available'),(20,'available'),(21,'available'),(22,'available'),
  (8,'limited'),(23,'limited'),(24,'limited'),(25,'limited'),(26,'limited'),(27,'limited'),(28,'limited'),(29,'limited'),(30,'limited'),(31,'limited'),
  (10,'full'),(11,'full'),(12,'full'),(13,'full'),(14,'full')) v(d,s);

commit;
