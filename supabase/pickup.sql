-- Pickup orders: the customer collects from the restaurant, so no rider and no delivery fee.
alter table public.orders add column if not exists fulfilment text not null default 'delivery' check (fulfilment in ('delivery', 'pickup'));

create or replace function public.set_order_fee() returns trigger
language plpgsql as $$
declare
  base_fee constant integer := 100;
  per_km constant integer := 40;
  min_fee constant integer := 150;
  a double precision;
  km double precision;
begin
  if new.fulfilment = 'pickup' then
    new.distance_km := 0;
    new.fee_kes := 0;
    return new;
  end if;
  a := sin(radians(new.drop_lat - new.pickup_lat) / 2) ^ 2
     + cos(radians(new.pickup_lat)) * cos(radians(new.drop_lat))
     * sin(radians(new.drop_lng - new.pickup_lng) / 2) ^ 2;
  km := 2 * 6371 * asin(sqrt(a)) * 1.3;
  new.distance_km := round(km::numeric, 2);
  new.fee_kes := greatest(min_fee, (round((base_fee + per_km * km) / 10) * 10)::integer);
  return new;
end $$;

-- Riders must never see or accept pickup orders.
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders for select using (
  customer_id = auth.uid()
  or rider_id = auth.uid()
  or public.is_dispatcher()
  or (status = 'new' and fulfilment = 'delivery' and public.my_role() = 'rider')
);
drop policy if exists orders_rider_accept on public.orders;
create policy orders_rider_accept on public.orders for update
  using (rider_id is null and status = 'new' and fulfilment = 'delivery' and public.my_role() = 'rider')
  with check (rider_id = auth.uid() and status = 'assigned');

drop function if exists public.place_restaurant_order(bigint, jsonb, text, double precision, double precision, text, text, text, text);
create function public.place_restaurant_order(
  p_restaurant bigint, p_items jsonb, p_drop_label text, p_drop_lat double precision,
  p_drop_lng double precision, p_payment text, p_notes text, p_recipient_name text, p_recipient_phone text,
  p_fulfilment text default 'delivery'
) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  r public.restaurants; mi public.menu_items; it jsonb; q integer; total integer := 0; oid bigint;
  f text := coalesce(p_fulfilment, 'delivery');
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if f not in ('delivery', 'pickup') then raise exception 'Invalid order type'; end if;
  select * into r from public.restaurants where id = p_restaurant and is_active;
  if not found then raise exception 'This restaurant is not taking orders yet'; end if;
  if r.lat is null or r.lng is null then raise exception 'This restaurant has no pickup location yet'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty';
  end if;
  insert into public.orders (customer_id, pickup_label, pickup_lat, pickup_lng, drop_label, drop_lat, drop_lng,
    item_type, notes, payment_method, recipient_name, recipient_phone, restaurant_id, fulfilment)
  values (auth.uid(), r.name, r.lat, r.lng,
    case when f = 'pickup' then 'Pickup at ' || r.name else p_drop_label end,
    case when f = 'pickup' then r.lat else p_drop_lat end,
    case when f = 'pickup' then r.lng else p_drop_lng end,
    'food', nullif(trim(p_notes), ''), p_payment,
    case when f = 'pickup' then null else nullif(trim(p_recipient_name), '') end,
    case when f = 'pickup' then null else nullif(trim(p_recipient_phone), '') end,
    r.id, f)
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
revoke all on function public.place_restaurant_order(bigint, jsonb, text, double precision, double precision, text, text, text, text, text) from public, anon;
grant execute on function public.place_restaurant_order(bigint, jsonb, text, double precision, double precision, text, text, text, text, text) to authenticated;
alter table public.orders add column if not exists recipient_address text;
