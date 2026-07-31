alter table public.bookings
  add column if not exists declined_at timestamptz null,
  add column if not exists declined_by uuid null references auth.users(id) on delete set null;

comment on column public.bookings.declined_at is
  'Timestamp when an administrator declined the booking request.';

comment on column public.bookings.declined_by is
  'Authenticated administrator who declined the booking request.';

-- Rollback:
-- alter table public.bookings drop column if exists declined_by;
-- alter table public.bookings drop column if exists declined_at;
