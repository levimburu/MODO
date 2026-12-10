
-- Address details (applied as migration orders_drop_address_details)
alter table public.orders
  add column if not exists drop_building text,
  add column if not exists drop_floor text,
  add column if not exists drop_unit text;
-- place_restaurant_order gained p_drop_building / p_drop_floor / p_drop_unit / p_drop_directions.

-- Fix (migration fix_restaurant_order_total_and_guard_new_columns):
-- place_restaurant_order now totals the cart BEFORE inserting the order, because guard_order_update
-- blocks customers from updating items_total_kes afterwards. guard_order_update also locks the new columns.

-- Place type (migration orders_drop_kind): orders.drop_kind in ('house','apartment','building','pin'),
-- p_drop_kind added to place_restaurant_order, and guard_order_update locks it.

-- Shop for me (migration orders_shop_for_me): order_kind 'shop', shop_store, shopping_list,
-- shopping_budget_kes (200..5000), shopping_substitution (call/similar/skip), shopping_fee_kes.
-- Trigger set_order_shopping sets the fee (10% of budget, minimum 100) and forces item_type = 'shopping'.
-- guard_order_update locks all of these after the order is placed.
