import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { ROUTES } from '@core/constants/routes';
import { ToastService } from '@core/services/toast.service';

async function ensureAuthReady(auth: AuthService): Promise<void> {
  if (!auth.initialized()) {
    await auth.initialize();
  }
}

export const adminGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  await ensureAuthReady(auth);

  if (auth.isAdmin()) {
    return true;
  }

  toast.warning({
    title: 'Access denied',
    description: 'This section is only available to admin accounts.',
  });

  return router.createUrlTree([ROUTES.DASHBOARD.HOME]);
};
