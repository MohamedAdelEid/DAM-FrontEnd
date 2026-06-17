import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthApiService } from '@core/api/auth-api.service';
import { API_ENDPOINTS } from '@core/api/api.config';
import { TokenStorageService } from '@core/services/token-storage.service';

const AUTH_SKIP_PATHS = [
  API_ENDPOINTS.auth.login,
  API_ENDPOINTS.auth.register,
  API_ENDPOINTS.auth.refresh,
  API_ENDPOINTS.auth.verifyEmail,
  API_ENDPOINTS.auth.resendVerification,
  API_ENDPOINTS.auth.forgotPassword,
  API_ENDPOINTS.auth.verifyResetOtp,
  API_ENDPOINTS.auth.resetPassword,
];

function shouldSkipAuth(url: string): boolean {
  return AUTH_SKIP_PATHS.some((path) => url.includes(path));
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStorage = inject(TokenStorageService);
  const authApi = inject(AuthApiService);

  if (shouldSkipAuth(req.url)) {
    return next(req);
  }

  const accessToken = tokenStorage.getAccessToken();
  const authReq = accessToken
    ? req.clone({ setHeaders: { Authorization: `Bearer ${accessToken}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || shouldSkipAuth(req.url)) {
        return throwError(() => error);
      }

      const refreshToken = tokenStorage.getRefreshToken();
      if (!refreshToken) {
        tokenStorage.clearTokens();
        return throwError(() => error);
      }

      return authApi.refresh(refreshToken).pipe(
        switchMap((tokens) => {
          tokenStorage.setTokens(tokens.access, tokens.refresh);
          const retryReq = req.clone({
            setHeaders: { Authorization: `Bearer ${tokens.access}` },
          });
          return next(retryReq);
        }),
        catchError((refreshError) => {
          tokenStorage.clearTokens();
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};
