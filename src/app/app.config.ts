import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideMotionFeatures, ngmAllFeatures } from '@scripttype/ng-motion';
import { authInterceptor } from '@core/interceptors/auth.interceptor';
import { provideAuthInitializer } from '@core/providers/auth.initializer';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter(routes),
    provideMotionFeatures(ngmAllFeatures),
    provideAuthInitializer(),
  ],
};
