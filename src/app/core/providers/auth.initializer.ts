import { inject, provideAppInitializer } from '@angular/core';
import { AuthService } from '@core/services/auth.service';

export function provideAuthInitializer() {
  return provideAppInitializer(() => inject(AuthService).initialize());
}
