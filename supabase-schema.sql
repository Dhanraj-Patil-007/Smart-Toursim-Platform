create extension if not exists pgcrypto;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_ref text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_name text not null,
  customer_email text not null,
  destination text not null,
  departure_date date not null,
  duration_days integer not null check (duration_days between 1 and 30),
  party jsonb not null default '{}'::jsonb,
  package_name text not null check (package_name in ('Gold','Silver','Diamond')),
  estimated_total_inr integer not null check (estimated_total_inr > 0),
  trip_details jsonb not null default '{}'::jsonb,
  status text not null default 'booked' check (status in ('booked','cancelled')),
  created_at timestamptz not null default now()
);

alter table public.bookings enable row level security;
drop policy if exists "Customers can read their own bookings" on public.bookings;
create policy "Customers can read their own bookings"
  on public.bookings for select to authenticated
  using (auth.uid() = user_id);

grant select on public.bookings to authenticated;

-- Booking inserts are performed by the Netlify function after it verifies the
-- Supabase access token. The service-role key stays server-side in Netlify.

-- If this file is run over the earlier request-based schema, normalize old rows
-- and replace the previous status constraint with the in-platform booking states.
alter table public.bookings drop constraint if exists bookings_status_check;
update public.bookings set status = 'booked'
where status in ('received','contacted','quoted','confirmed');
alter table public.bookings add constraint bookings_status_check
  check (status in ('booked','cancelled'));
