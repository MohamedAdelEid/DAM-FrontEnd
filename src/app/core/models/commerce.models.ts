export interface CartProduct {
  id: number;
  name: string;
  slug: string;
  price: string;
  stock: number;
  is_active: boolean;
  primary_image: string | null;
}

export interface CartItem {
  id: number;
  product: CartProduct;
  quantity: number;
  unit_price: string;
  subtotal: string;
}

export interface Cart {
  id: number;
  user_username?: string;
  user_email?: string;
  items: CartItem[];
  item_count: number;
  total_price: string | number;
  created_at: string;
  updated_at: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderProduct {
  id: number;
  name: string;
  slug: string;
  price: string;
  stock: number;
  is_active: boolean;
}

export interface OrderItem {
  id: number;
  product: OrderProduct | null;
  seller: number | null;
  seller_store_name: string | null;
  quantity: number;
  unit_price: string;
  subtotal: string;
}

export interface Order {
  id: number;
  user?: number;
  user_username: string | null;
  user_email: string | null;
  status: OrderStatus;
  status_display: string;
  subtotal: string;
  shipping_cost: string;
  total: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface CheckoutRequest {
  shipping_cost?: string | number;
}

export const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
};
