export type UserRole = 'customer' | 'seller' | 'admin';

export type RegisterRole = Exclude<UserRole, 'admin'>;

export interface TokenPair {
  access: string;
  refresh: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  phone: string;
  role: RegisterRole;
  password: string;
}

export interface RegisterResponse {
  id: number;
  username: string;
  email: string;
  phone: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse extends TokenPair {
  role: UserRole;
  username: string;
  email: string;
}

export interface VerifyEmailRequest {
  email: string;
  otp: string;
}

export interface ResendVerificationRequest {
  email: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyResetOtpRequest {
  email: string;
  otp: string;
}

export interface VerifyResetOtpResponse {
  detail: string;
  reset_token: string;
}

export interface ResetPasswordRequest {
  email: string;
  reset_token: string;
  password: string;
}

export interface UserProfile {
  username: string;
  email: string;
  phone: string;
  role: UserRole;
  full_name: string;
  address: string;
  city: string;
  country: string;
  profile_image?: string | null;
}

export interface ApiDetailResponse {
  detail: string;
}

export interface ApiErrorBody {
  detail?: string | string[];
  [field: string]: unknown;
}
