create index if not exists bookings_declined_by_idx
  on public.bookings (declined_by)
  where declined_by is not null;

-- Rollback:
-- drop index if exists public.bookings_declined_by_idx;
