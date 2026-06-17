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
  },
} as const;
