-- Send / collect parcel (applied as migration orders_collect_parcel)
alter table public.orders
  add column if not exists order_kind text not null default 'send',
  add column if not exists collection_details text,
  add column if not exists pickup_contact_phone text;
alter table public.orders add constraint orders_order_kind_check check (order_kind in ('send','collect'));
alter table public.orders add constraint orders_collection_details_len check (collection_details is null or char_length(collection_details) <= 300);
alter table public.orders add constraint orders_pickup_contact_phone_len check (pickup_contact_phone is null or char_length(pickup_contact_phone) <= 30);
