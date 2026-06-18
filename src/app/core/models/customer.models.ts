import { ListQueryParams, PaginatedResponse } from '@core/models/catalog.models';

export interface Customer {
  id: number;
  username: string;
  email: string;
  phone: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  full_name: string;
  date_joined: string;
  order_count: number;
}

export interface CustomerUpdatePayload {
  is_active?: boolean;
  is_verified?: boolean;
}

export interface DashboardStats {
  total_revenue: string | number;
  recent_revenue: string | number;
  total_orders: number;
  recent_orders: number;
  total_products: number;
  total_customers: number;
  total_sellers: number;
  pending_orders: number;
}

export interface ProfileUpdatePayload {
  full_name?: string;
  address?: string;
  city?: string;
  country?: string;
}
