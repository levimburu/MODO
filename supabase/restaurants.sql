-- Restaurants, menus and food orders. Already applied to the live database
-- (migration restaurants_menus_and_food_orders). Kept here for reference.
--
-- Switch a partner on once its menu and pickup location are in:
--   update public.restaurants set lat = 1.0, lng = 35.0, address = 'Street, Kitale', is_active = true where slug = 'mimi-house';
-- Add a menu item:
--   insert into public.menu_items (restaurant_id, category, name, description, price_kes, sort)
--   values ((select id from public.restaurants where slug = 'mimi-house'), 'Mains', 'Dish name', 'Short description', 600, 1);
-- Switch the sample restaurant off before launch:
--   update public.restaurants set is_active = false where slug = 'sample-kitchen';

create table public.restaurants (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  tagline text,
  cuisine text,
  address text,
  lat double precision,
  lng double precision,
  prep_min integer not null default 20,
  is_active boolean not null default false,
  is_demo boolean not null default false,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.menu_items (
  id bigint generated always as identity primary key,
  restaurant_id bigint not null references public.restaurants (id) on delete cascade,
  category text not null default 'Menu',
  name text not null,
  description text,
  price_kes integer not null check (price_kes >= 0),
  is_available boolean not null default true,
  sort integer not null default 0
);
create index menu_items_restaurant_idx on public.menu_items (restaurant_id, sort);

alter table public.orders
  add column restaurant_id bigint references public.restaurants (id),
  add column items_total_kes integer;

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders (id) on delete cascade,
  menu_item_id bigint references public.menu_items (id) on delete set null,
  name text not null,
  qty integer not null check (qty between 1 and 50),
  unit_price_kes integer not null
);
create index order_items_order_idx on public.order_items (order_id);

alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;
alter table public.order_items enable row level security;

create policy restaurants_select on public.restaurants for select to authenticated using (true);
create policy restaurants_dispatcher_write on public.restaurants for all to authenticated
  using (public.is_dispatcher()) with check (public.is_dispatcher());
create policy menu_select on public.menu_items for select to authenticated using (
  public.is_dispatcher()
  or exists (select 1 from public.restaurants r where r.id = menu_items.restaurant_id and r.is_active)
);
create policy menu_dispatcher_write on public.menu_items for all to authenticated
  using (public.is_dispatcher()) with check (public.is_dispatcher());
create policy order_items_select on public.order_items for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_items.order_id)
);

grant select on public.restaurants, public.menu_items, public.order_items to authenticated;
grant insert, update, delete on public.restaurants, public.menu_items to authenticated;

-- Customers place food orders through this function so prices always come from the menu.
create function public.place_restaurant_order(
  p_restaurant bigint, p_items jsonb, p_drop_label text, p_drop_lat double precision,
  p_drop_lng double precision, p_payment text, p_notes text, p_recipient_name text, p_recipient_phone text
) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  r public.restaurants; mi public.menu_items; it jsonb; q integer; total integer := 0; oid bigint;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select * into r from public.restaurants where id = p_restaurant and is_active;
  if not found then raise exception 'This restaurant is not taking orders yet'; end if;
  if r.lat is null or r.lng is null then raise exception 'This restaurant has no pickup location yet'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty';
  end if;
  insert into public.orders (customer_id, pickup_label, pickup_lat, pickup_lng, drop_label, drop_lat, drop_lng,
    item_type, notes, payment_method, recipient_name, recipient_phone, restaurant_id)
  values (auth.uid(), r.name, r.lat, r.lng, p_drop_label, p_drop_lat, p_drop_lng,
    'food', nullif(trim(p_notes), ''), p_payment, nullif(trim(p_recipient_name), ''), nullif(trim(p_recipient_phone), ''), r.id)
  returning id into oid;
  for it in select * from jsonb_array_elements(p_items) loop
    q := (it ->> 'qty')::integer;
    if q is null or q < 1 or q > 50 then raise exception 'Invalid quantity'; end if;
    select * into mi from public.menu_items where id = (it ->> 'id')::bigint and restaurant_id = r.id and is_available;
    if not found then raise exception 'An item in your cart is no longer available'; end if;
    insert into public.order_items (order_id, menu_item_id, name, qty, unit_price_kes) values (oid, mi.id, mi.name, q, mi.price_kes);
    total := total + mi.price_kes * q;
  end loop;
  update public.orders set items_total_kes = total where id = oid;
  return oid;
end $$;
revoke all on function public.place_restaurant_order(bigint, jsonb, text, double precision, double precision, text, text, text, text) from public, anon;
grant execute on function public.place_restaurant_order(bigint, jsonb, text, double precision, double precision, text, text, text, text) to authenticated;

-- Logos and photos (already applied). Real files go in public/restaurants/, then e.g.:
--   update public.restaurants set logo_url = '/restaurants/mimi-house.png' where slug = 'mimi-house';
--   update public.menu_items set image_url = '/restaurants/chips.jpg' where id = 1;
alter table public.restaurants add column if not exists logo_url text, add column if not exists cover_url text;
alter table public.menu_items add column if not exists image_url text;
