export interface SellerStats {
  has_store: boolean;
  store_name: string;
  is_approved: boolean;
  total_products: number;
  active_products: number;
  total_orders: number;
  pending_orders: number;
  recent_orders: number;
  total_revenue: string | number;
  recent_revenue: string | number;
}

export interface SellerOrder {
  id: number;
  user: number;
  user_username: string | null;
  user_email: string | null;
  status: string;
  status_display: string;
  seller_subtotal: string | number;
  items: SellerOrderItem[];
  created_at: string;
  updated_at: string;
}

export interface SellerOrderItem {
  id: number;
  product: { id: number; name: string; slug: string; price: string; stock: number; is_active: boolean } | null;
  seller: number;
  seller_store_name: string | null;
  quantity: number;
  unit_price: string;
  subtotal: string;
}

export interface StorePayload {
  store_name: string;
  description?: string;
}
