import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { ROUTES } from '@core/constants/routes';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.user();
  if (user?.role === 'admin') return true;
  return router.createUrlTree([ROUTES.DASHBOARD.HOME]);
};
