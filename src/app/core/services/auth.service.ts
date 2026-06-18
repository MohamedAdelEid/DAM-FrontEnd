import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AccountsApiService } from '@core/api/accounts-api.service';
import { AuthApiService } from '@core/api/auth-api.service';
import {
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResendVerificationRequest,
  ResetPasswordRequest,
  UserProfile,
  UserRole,
  VerifyEmailRequest,
  VerifyResetOtpRequest,
} from '@core/models/auth.models';
import { ROUTES } from '@core/constants/routes';
import { TokenStorageService } from '@core/services/token-storage.service';
import { CartService } from '@core/services/cart.service';
import { decodeJwtPayload } from '@core/utils/jwt';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly authApi = inject(AuthApiService);
  private readonly accountsApi = inject(AccountsApiService);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly cartService = inject(CartService);

  readonly user = signal<UserProfile | null>(null);
  readonly initialized = signal(false);

  async initialize(): Promise<void> {
    if (!this.tokenStorage.hasTokens()) {
      this.initialized.set(true);
      return;
    }

    const access = this.tokenStorage.getAccessToken();
    if (access) {
      this.hydrateUserFromAccessToken(access);
    }

    try {
      const profile = await firstValueFrom(this.accountsApi.getProfile());
      this.user.set(profile);
      await this.cartService.loadCart();
    } catch {
      this.tokenStorage.clearTokens();
      this.user.set(null);
      this.cartService.clearLocal();
    } finally {
      this.initialized.set(true);
    }
  }

  private hydrateUserFromAccessToken(access: string): void {
    const claims = decodeJwtPayload(access);
    if (!claims || typeof claims['role'] !== 'string') return;

    this.user.set({
      username: typeof claims['username'] === 'string' ? claims['username'] : '',
      email: typeof claims['email'] === 'string' ? claims['email'] : '',
      phone: '',
      role: claims['role'] as UserRole,
      full_name: '',
      address: '',
      city: '',
      country: '',
    });
  }

  isAuthenticated(): boolean {
    return this.user() !== null;
  }

  isAdmin(): boolean {
    return this.user()?.role === 'admin';
  }

  isSeller(): boolean {
    return this.user()?.role === 'seller';
  }

  async register(payload: RegisterRequest) {
    return firstValueFrom(this.authApi.register(payload));
  }

  async login(payload: LoginRequest): Promise<UserProfile> {
    const response = await firstValueFrom(this.authApi.login(payload));
    this.tokenStorage.setTokens(response.access, response.refresh);
    this.user.set({
      username: response.username,
      email: response.email,
      phone: '',
      role: response.role,
      full_name: '',
      address: '',
      city: '',
      country: '',
    });

    const profile = await firstValueFrom(this.accountsApi.getProfile());
    this.user.set(profile);
    await this.cartService.loadCart();
    return profile;
  }

  async logout(): Promise<void> {
    const refresh = this.tokenStorage.getRefreshToken();
    if (refresh) {
      try {
        await firstValueFrom(this.authApi.logout(refresh));
      } catch {
        // Ignore logout API errors and clear local session anyway.
      }
    }
    this.tokenStorage.clearTokens();
    this.user.set(null);
    this.cartService.clearLocal();
    await this.router.navigate([ROUTES.AUTH.LOGIN]);
  }

  async verifyEmail(payload: VerifyEmailRequest) {
    return firstValueFrom(this.authApi.verifyEmail(payload));
  }

  async resendVerification(payload: ResendVerificationRequest) {
    return firstValueFrom(this.authApi.resendVerification(payload));
  }

  async forgotPassword(payload: ForgotPasswordRequest) {
    return firstValueFrom(this.authApi.forgotPassword(payload));
  }

  async verifyResetOtp(payload: VerifyResetOtpRequest) {
    return firstValueFrom(this.authApi.verifyResetOtp(payload));
  }

  async resetPassword(payload: ResetPasswordRequest) {
    return firstValueFrom(this.authApi.resetPassword(payload));
  }
}
