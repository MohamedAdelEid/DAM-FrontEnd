import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ApiDetailResponse,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ResendVerificationRequest,
  ResetPasswordRequest,
  TokenPair,
  VerifyEmailRequest,
  VerifyResetOtpRequest,
  VerifyResetOtpResponse,
} from '@core/models/auth.models';
import { API_BASE_URL, API_ENDPOINTS } from './api.config';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_BASE_URL;

  register(payload: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.baseUrl}${API_ENDPOINTS.auth.register}`, payload);
  }

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}${API_ENDPOINTS.auth.login}`, payload);
  }

  refresh(refresh: string): Observable<TokenPair> {
    return this.http.post<TokenPair>(`${this.baseUrl}${API_ENDPOINTS.auth.refresh}`, { refresh });
  }

  logout(refresh: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}${API_ENDPOINTS.auth.logout}`, { refresh });
  }

  verifyEmail(payload: VerifyEmailRequest): Observable<ApiDetailResponse> {
    return this.http.post<ApiDetailResponse>(`${this.baseUrl}${API_ENDPOINTS.auth.verifyEmail}`, payload);
  }

  resendVerification(payload: ResendVerificationRequest): Observable<ApiDetailResponse> {
    return this.http.post<ApiDetailResponse>(
      `${this.baseUrl}${API_ENDPOINTS.auth.resendVerification}`,
      payload,
    );
  }

  forgotPassword(payload: ForgotPasswordRequest): Observable<ApiDetailResponse> {
    return this.http.post<ApiDetailResponse>(`${this.baseUrl}${API_ENDPOINTS.auth.forgotPassword}`, payload);
  }

  verifyResetOtp(payload: VerifyResetOtpRequest): Observable<VerifyResetOtpResponse> {
    return this.http.post<VerifyResetOtpResponse>(
      `${this.baseUrl}${API_ENDPOINTS.auth.verifyResetOtp}`,
      payload,
    );
  }

  resetPassword(payload: ResetPasswordRequest): Observable<ApiDetailResponse> {
    return this.http.post<ApiDetailResponse>(`${this.baseUrl}${API_ENDPOINTS.auth.resetPassword}`, payload);
  }
}
