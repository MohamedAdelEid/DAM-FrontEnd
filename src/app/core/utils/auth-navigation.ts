import { ROUTES } from '@core/constants/routes';
import { UserRole } from '@core/models/auth.models';

export function getDefaultRouteForRole(role: UserRole | undefined): string {
  switch (role) {
    case 'admin':
    case 'seller':
      return ROUTES.DASHBOARD.HOME;
    case 'customer':
      return ROUTES.STORE;
    default:
      return ROUTES.STORE;
  }
}
