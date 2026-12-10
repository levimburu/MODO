-- Security hardening (already applied to the live project, 2026-12-10).
-- 1. Least-privilege grants
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
-- 2. Helper/trigger functions: no anonymous execution, fixed search_path
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.is_dispatcher() from public, anon;
revoke execute on function public.my_role() from public, anon;
alter function public.set_order_fee() set search_path = public;
alter function public.touch_updated_at() set search_path = public;
-- 3. Customers may only insert plain delivery orders; food orders go through place_restaurant_order
drop policy if exists orders_insert on public.orders;
create policy orders_insert on public.orders for insert to authenticated with check (
  customer_id = auth.uid() and status = 'new' and rider_id is null
  and fulfilment = 'delivery' and restaurant_id is null and coalesce(items_total_kes, 0) = 0
);
alter policy orders_select on public.orders to authenticated;
alter policy orders_customer_cancel on public.orders to authenticated;
alter policy orders_rider_accept on public.orders to authenticated;
alter policy orders_rider_progress on public.orders to authenticated;
alter policy orders_dispatcher_all on public.orders to authenticated;
alter policy profiles_select on public.profiles to authenticated;
alter policy profiles_update_own on public.profiles to authenticated;
alter policy locations_select on public.rider_locations to authenticated;
alter policy locations_insert on public.rider_locations to authenticated;
alter policy locations_update on public.rider_locations to authenticated;
-- 4. guard_order_update(): non-dispatchers can only change status along allowed steps
--    (customer: new -> cancelled; rider: new -> assigned (self), assigned -> picked_up -> delivered).
--    See the migration "security_hardening_orders_and_grants" for the full function body.
-- 5. limit_open_orders(): at most 5 open orders per customer.
-- 6. Length and coordinate CHECK constraints on orders, profiles and rider_locations.
