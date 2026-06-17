import { Routes } from '@angular/router';
import { authGuard, guestGuard } from '@core/guards/auth.guard';
import { AuthLayoutComponent } from '@layouts/auth/auth-layout.component';
import { DashboardLayoutComponent } from '@layouts/dashboard/dashboard-layout.component';
import { ForgotPasswordPageComponent } from '@features/auth/forgot-password/forgot-password-page.component';
import { LoginPageComponent } from '@features/auth/login/login-page.component';
import { RegisterPageComponent } from '@features/auth/register/register-page.component';
import { ResetPasswordPageComponent } from '@features/auth/reset-password/reset-password-page.component';
import { VerifyEmailPageComponent } from '@features/auth/verify-email/verify-email-page.component';
import { VerifyResetOtpPageComponent } from '@features/auth/verify-reset-otp/verify-reset-otp-page.component';
import { DashboardHomePageComponent } from '@features/dashboard/home/dashboard-home-page.component';
import { PlaceholderPageComponent } from '@features/dashboard/placeholder/placeholder-page.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'auth',
    component: AuthLayoutComponent,
    canActivate: [guestGuard],
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: LoginPageComponent },
      { path: 'register', component: RegisterPageComponent },
      { path: 'verify-email', component: VerifyEmailPageComponent },
      { path: 'forgot-password', component: ForgotPasswordPageComponent },
      { path: 'verify-reset-otp', component: VerifyResetOtpPageComponent },
      { path: 'reset-password', component: ResetPasswordPageComponent },
    ],
  },
  {
    path: 'dashboard',
    component: DashboardLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', component: DashboardHomePageComponent },
      { path: 'products', component: PlaceholderPageComponent, data: { title: 'Products' } },
      { path: 'categories', component: PlaceholderPageComponent, data: { title: 'Categories' } },
      { path: 'orders', component: PlaceholderPageComponent, data: { title: 'Orders' } },
      { path: 'customers', component: PlaceholderPageComponent, data: { title: 'Customers' } },
      { path: 'settings', component: PlaceholderPageComponent, data: { title: 'Settings' } },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
