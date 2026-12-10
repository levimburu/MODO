export type Role = 'customer' | 'rider' | 'dispatcher';
export type OrderStatus = 'new' | 'assigned' | 'picked_up' | 'delivered' | 'cancelled';
export type ItemType = 'parcel' | 'documents' | 'shopping' | 'food' | 'other';

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: Role;
  is_online: boolean;
}

export interface Order {
  id: number;
  customer_id: string;
  rider_id: string | null;
  pickup_label: string;
  pickup_lat: number;
  pickup_lng: number;
  drop_label: string;
  drop_lat: number;
  drop_lng: number;
  item_type: ItemType;
  notes: string | null;
  recipient_name: string | null;
  recipient_phone: string | null;
  recipient_address: string | null;
  drop_kind: 'house' | 'apartment' | 'building' | 'pin' | null;
  drop_building: string | null;
  drop_floor: string | null;
  drop_unit: string | null;
  order_kind: 'send' | 'collect' | 'shop';
  shop_store: string | null;
  shopping_list: string | null;
  shopping_budget_kes: number | null;
  shopping_substitution: 'call' | 'similar' | 'skip' | null;
  shopping_fee_kes: number | null;
  collection_details: string | null;
  pickup_contact_phone: string | null;
  fulfilment: 'delivery' | 'pickup';
  restaurant_id: number | null;
  items_total_kes: number | null;
  distance_km: number | null;
  fee_kes: number | null;
  promo_discount_kes: number;
  payment_method: 'cash' | 'mpesa';
  status: OrderStatus;
  created_at: string;
}

export interface RiderLocation {
  rider_id: string;
  lat: number;
  lng: number;
  heading: number | null;
  updated_at: string;
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: 'Finding a rider',
  assigned: 'Rider assigned',
  picked_up: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const ITEM_LABEL: Record<ItemType, string> = {
  parcel: 'Parcel',
  documents: 'Documents',
  shopping: 'Shopping',
  food: 'Food',
  other: 'Other',
};

export function homeFor(role: Role): string {
  if (role === 'rider') return '/rider';
  if (role === 'dispatcher') return '/dispatch';
  return '/orders';
}

export interface Restaurant {
  id: number;
  slug: string;
  name: string;
  tagline: string | null;
  cuisine: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  prep_min: number;
  is_active: boolean;
  is_demo: boolean;
  logo_url: string | null;
  cover_url: string | null;
}

export interface MenuItem {
  id: number;
  restaurant_id: number;
  category: string;
  name: string;
  description: string | null;
  price_kes: number;
  is_available: boolean;
  sort: number;
  image_url: string | null;
}

export interface OrderItem {
  id: number;
  order_id: number;
  name: string;
  qty: number;
  unit_price_kes: number;
}

export const PICKUP_STATUS_LABEL: Record<OrderStatus, string> = {
  new: 'Order received',
  assigned: 'Being prepared',
  picked_up: 'Ready to collect',
  delivered: 'Collected',
  cancelled: 'Cancelled',
};

// Pickup orders have their own wording because no rider is involved.
export function statusLabel(o: { status: OrderStatus; fulfilment?: string | null }): string {
  return o.fulfilment === 'pickup' ? PICKUP_STATUS_LABEL[o.status] : STATUS_LABEL[o.status];
}

export const SUBST_LABEL: Record<'call' | 'similar' | 'skip', string> = {
  call: 'Call me',
  similar: 'Pick a similar item',
  skip: 'Skip it',
};
