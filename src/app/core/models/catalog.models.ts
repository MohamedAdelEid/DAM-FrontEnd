export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ListQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  is_active: boolean;
  product_count: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string;
  price: string;
  stock: number;
  is_active: boolean;
  category: number;
  category_name: string;
  seller: number;
  seller_store_name: string;
  primary_image: string | null;
  created_at: string;
  updated_at?: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  link_url: string;
  button_text: string;
  order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Seller {
  id: number;
  user: number;
  user_username: string;
  store_name: string;
  description: string;
  logo: string | null;
  is_approved: boolean;
  product_count: number;
  created_at: string;
  updated_at?: string;
}

export interface LandingPageData {
  banners: Banner[];
  categories: Category[];
  featured_products: Product[];
  sellers: Seller[];
}

export interface CategoryFormData {
  name: string;
  slug?: string;
  description?: string;
  is_active?: boolean;
}

export interface BannerFormData {
  title: string;
  subtitle?: string;
  link_url?: string;
  button_text?: string;
  order?: number;
  is_active?: boolean;
}

export interface ProductFormData {
  name: string;
  slug?: string;
  description: string;
  price: string;
  stock: number;
  category: number;
  is_active?: boolean;
}
