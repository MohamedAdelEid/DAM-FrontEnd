import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ROUTES } from '@core/constants/routes';
import { AuthService } from '@core/services/auth.service';
import { getDefaultRouteForRole } from '@core/utils/auth-navigation';

async function ensureAuthReady(auth: AuthService): Promise<void> {
  if (!auth.initialized()) {
    await auth.initialize();
  }
}

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  await ensureAuthReady(auth);

  if (auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree([ROUTES.AUTH.LOGIN]);
};

export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  await ensureAuthReady(auth);

  if (!auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree([getDefaultRouteForRole(auth.user()?.role)]);
};
