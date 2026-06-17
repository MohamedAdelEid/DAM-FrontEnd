export const ROUTES = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    VERIFY_EMAIL: '/auth/verify-email',
    FORGOT_PASSWORD: '/auth/forgot-password',
    VERIFY_RESET_OTP: '/auth/verify-reset-otp',
    RESET_PASSWORD: '/auth/reset-password',
  },
  DASHBOARD: {
    HOME: '/dashboard',
    PRODUCTS: '/dashboard/products',
    CATEGORIES: '/dashboard/categories',
    ORDERS: '/dashboard/orders',
    CUSTOMERS: '/dashboard/customers',
    SETTINGS: '/dashboard/settings',
  },
  STORE: '/',
} as const;
