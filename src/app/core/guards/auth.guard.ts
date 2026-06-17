import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ROUTES } from '@core/constants/routes';
import { AuthService } from '@core/services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.initialized()) {
    return false;
  }

  if (auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree([ROUTES.AUTH.LOGIN]);
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.initialized()) {
    return false;
  }

  if (!auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree([ROUTES.DASHBOARD.HOME]);
};
