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
  distance_km: number | null;
  fee_kes: number | null;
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
