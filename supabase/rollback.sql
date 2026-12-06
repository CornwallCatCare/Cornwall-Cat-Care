-- Undo the Cornwall Cat Care tables (deletes all cat bookings)
begin;
drop table if exists public.ccc_bookings;
drop table if exists public.ccc_day_status;
commit;
