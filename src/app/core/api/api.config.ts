import { environment } from '../../../environments/environment';

export const API_BASE_URL = environment.apiBaseUrl;

export const API_ENDPOINTS = {
  auth: {
    register: '/auth/register/',
    login: '/auth/login/',
    logout: '/auth/logout/',
    refresh: '/auth/refresh/',
    verifyEmail: '/auth/verify-email/',
    resendVerification: '/auth/resend-verification/',
    forgotPassword: '/auth/forgot-password/',
    verifyResetOtp: '/auth/verify-reset-otp/',
    resetPassword: '/auth/reset-password/',
  },
  accounts: {
    profile: '/accounts/profile/',
    health: '/accounts/health/',
    adminStats: '/accounts/admin/stats/',
    adminUsers: '/accounts/admin/users/',
    adminUserDetail: (id: number) => `/accounts/admin/users/${id}/`,
  },
  content: {
    landing: '/content/landing/',
    banners: '/content/banners/',
    bannerDetail: (id: number) => `/content/banners/${id}/`,
  },
  products: {
    list: '/products/',
    detail: (id: number) => `/products/${id}/`,
    categories: '/products/categories/',
    categoryDetail: (id: number) => `/products/categories/${id}/`,
  },
  vendors: {
    list: '/vendors/',
    me: '/vendors/me/',
    detail: (id: number) => `/vendors/${id}/`,
  },
  seller: {
    stats: '/seller/stats/',
  },
  cart: {
    list: '/cart/',
    add: '/cart/add/',
    clear: '/cart/clear/',
    adminList: '/cart/admin/',
    itemDetail: (id: number) => `/cart/items/${id}/`,
  },
  orders: {
    list: '/orders/',
    sellerList: '/orders/seller/',
    sellerDetail: (id: number) => `/orders/seller/${id}/`,
    detail: (id: number) => `/orders/${id}/`,
    checkout: '/orders/checkout/',
    cancel: (id: number) => `/orders/${id}/cancel/`,
    status: (id: number) => `/orders/${id}/status/`,
  },
} as const;
