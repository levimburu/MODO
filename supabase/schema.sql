-- MODO database. Paste the whole file into the Supabase SQL editor and run it once.
-- Roles: customer (default for every sign-up), rider, dispatcher.
-- Promote people in SQL (see README), never from the app.

create type public.order_status as enum ('new', 'assigned', 'picked_up', 'delivered', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'rider', 'dispatcher')),
  is_online boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.orders (
  id bigint generated always as identity primary key,
  customer_id uuid not null default auth.uid() references public.profiles (id),
  rider_id uuid references public.profiles (id),
  pickup_label text not null,
  pickup_lat double precision not null,
  pickup_lng double precision not null,
  drop_label text not null,
  drop_lat double precision not null,
  drop_lng double precision not null,
  item_type text not null default 'parcel' check (item_type in ('parcel', 'documents', 'shopping', 'food', 'other')),
  notes text,
  distance_km numeric(6, 2),
  fee_kes integer,
  payment_method text not null default 'cash' check (payment_method in ('cash', 'mpesa')),
  status public.order_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_customer_idx on public.orders (customer_id, created_at desc);
create index orders_rider_idx on public.orders (rider_id, status);

create table public.rider_locations (
  rider_id uuid primary key references public.profiles (id) on delete cascade,
  lat double precision not null,
  lng double precision not null,
  heading double precision,
  updated_at timestamptz not null default now()
);

-- Helpers (security definer so policies on profiles do not call themselves)
create function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create function public.is_dispatcher() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'dispatcher' from public.profiles where id = auth.uid()), false)
$$;

-- New sign-ups get a customer profile
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'phone'
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- The fee is worked out here so a customer cannot send their own price.
-- PLACEHOLDER RATES: Jane decides these. Change the three numbers below.
create function public.set_order_fee() returns trigger
language plpgsql as $$
declare
  base_fee constant integer := 100;      -- KES
  per_km constant integer := 40;         -- KES per km
  min_fee constant integer := 150;       -- KES
  a double precision;
  km double precision;
begin
  a := sin(radians(new.drop_lat - new.pickup_lat) / 2) ^ 2
     + cos(radians(new.pickup_lat)) * cos(radians(new.drop_lat))
     * sin(radians(new.drop_lng - new.pickup_lng) / 2) ^ 2;
  km := 2 * 6371 * asin(sqrt(a)) * 1.3;  -- straight line x 1.3 to allow for roads
  new.distance_km := round(km::numeric, 2);
  new.fee_kes := greatest(min_fee, (round((base_fee + per_km * km) / 10) * 10)::integer);
  return new;
end $$;
create trigger orders_set_fee before insert on public.orders
  for each row execute function public.set_order_fee();

create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

-- Row level security
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.rider_locations enable row level security;

create policy profiles_select on public.profiles for select using (
  id = auth.uid()
  or public.is_dispatcher()
  or id in (select rider_id from public.orders where customer_id = auth.uid() and rider_id is not null)
  or id in (select customer_id from public.orders where rider_id = auth.uid())
);
create policy profiles_update_own on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.my_role());

create policy orders_select on public.orders for select using (
  customer_id = auth.uid()
  or rider_id = auth.uid()
  or public.is_dispatcher()
  or (status = 'new' and public.my_role() = 'rider')
);
create policy orders_insert on public.orders for insert with check (
  customer_id = auth.uid() and status = 'new' and rider_id is null
);
create policy orders_customer_cancel on public.orders for update
  using (customer_id = auth.uid() and status = 'new')
  with check (customer_id = auth.uid() and status = 'cancelled');
create policy orders_rider_accept on public.orders for update
  using (rider_id is null and status = 'new' and public.my_role() = 'rider')
  with check (rider_id = auth.uid() and status = 'assigned');
create policy orders_rider_progress on public.orders for update
  using (rider_id = auth.uid() and status in ('assigned', 'picked_up'))
  with check (rider_id = auth.uid());
create policy orders_dispatcher_all on public.orders for update
  using (public.is_dispatcher()) with check (public.is_dispatcher());

-- A rider's position is visible to the rider, dispatchers, and only the customer
-- of that rider's current delivery.
create policy locations_select on public.rider_locations for select using (
  rider_id = auth.uid()
  or public.is_dispatcher()
  or exists (
    select 1 from public.orders o
    where o.rider_id = rider_locations.rider_id
      and o.customer_id = auth.uid()
      and o.status in ('assigned', 'picked_up')
  )
);
create policy locations_insert on public.rider_locations for insert with check (
  rider_id = auth.uid() and public.my_role() = 'rider'
);
create policy locations_update on public.rider_locations for update
  using (rider_id = auth.uid()) with check (rider_id = auth.uid());

-- Table access for signed-in users. New Supabase projects do not grant this
-- automatically; without it the app fails with "permission denied for table".
-- Row level security above still decides which rows each person can see or change.
grant usage on schema public to anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone, is_online) on public.profiles to authenticated;
grant select, insert, update on public.orders to authenticated;
grant select, insert, update on public.rider_locations to authenticated;
grant execute on function public.my_role() to authenticated;
grant execute on function public.is_dispatcher() to authenticated;

-- Live updates
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.rider_locations;

-- Receiver details for "sending to someone else"
alter table public.orders add column if not exists recipient_name text, add column if not exists recipient_phone text;
