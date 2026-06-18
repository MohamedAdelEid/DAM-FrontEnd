import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgmMotionDirective } from '@scripttype/ng-motion';
import { LucideArrowRight, LucideLock, LucideMail } from '@lucide/angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { ROUTES } from '@core/constants/routes';
import { AuthService } from '@core/services/auth.service';
import { ToastService } from '@core/services/toast.service';
import { getApiErrorMessage } from '@core/utils/api-error';
import { getDefaultRouteForRole } from '@core/utils/auth-navigation';
import { getZodError, zodValidator } from '@core/validators/zod-validator';
import { FieldErrorComponent } from '@shared/components/field-error.component';
import { fieldTransition } from '@layouts/dashboard/constants/animations';
import { loginSchema } from './login.schema';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    NgmMotionDirective,
    LucideMail,
    LucideLock,
    LucideArrowRight,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    HlmCheckboxImports,
    FieldErrorComponent,
  ],
  template: `
    <div ngmMotion [initial]="{ opacity: 0, y: 20 }" [animate]="{ opacity: 1, y: 0 }" [transition]="{ duration: 0.5, ease: 'easeOut' }" class="auth-card">
      <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(0)" class="mb-8 max-w-[430px]">
        <h1 class="font-extrabold text-center leading-tight text-foreground text-[30px]">Sign in</h1>
        <p class="font-normal text-center text-muted-foreground text-base mt-3">Welcome back to DAM Store</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="max-w-[430px]">
        <div class="space-y-5">
          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(1)">
            <label hlmLabel for="login-email" class="text-sm font-bold">Email</label>
            <div class="relative mt-2">
              <svg lucideMail class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="login-email" type="email" formControlName="email" placeholder="admin@dam.test" class="auth-input" />
            </div>
            <app-field-error [message]="getZodError(form.controls.email)" />
          </div>

          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(2)">
            <div class="flex justify-between items-center">
              <label hlmLabel for="login-password" class="text-sm font-bold">Password</label>
              <a [routerLink]="routes.AUTH.FORGOT_PASSWORD" class="text-sm font-medium text-primary hover:underline">Forgot password?</a>
            </div>
            <div class="relative mt-2">
              <svg lucideLock class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="login-password" type="password" formControlName="password" placeholder="Enter your password" class="auth-input" />
            </div>
            <app-field-error [message]="getZodError(form.controls.password)" />
          </div>
        </div>

        <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(3)" class="mt-5">
          <div class="flex items-center gap-2.5">
            <hlm-checkbox id="login-remember" formControlName="rememberMe" />
            <label for="login-remember" class="text-sm cursor-pointer select-none">Remember me on this device</label>
          </div>
        </div>

        <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(4)" class="mt-6">
          <button hlmBtn type="submit" class="w-full h-12 text-base font-bold" [disabled]="isSubmitting()">
            @if (isSubmitting()) {
              Signing in...
            } @else {
              <span class="inline-flex items-center gap-2">
                Sign in
                <svg lucideArrowRight class="w-5 h-5"></svg>
              </span>
            }
          </button>
        </div>
      </form>

      <p ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(5)" class="mt-6 text-center text-base text-muted-foreground">
        Don't have an account?
        <a [routerLink]="routes.AUTH.REGISTER" class="text-primary font-bold hover:underline">Create account</a>
      </p>
    </div>
  `,
})
export class LoginPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);

  protected readonly routes = ROUTES;
  protected readonly fieldTransition = fieldTransition;
  protected readonly getZodError = getZodError;
  protected readonly isSubmitting = signal(false);

  readonly form = this.fb.nonNullable.group(
    {
      email: ['', Validators.required],
      password: ['', Validators.required],
      rememberMe: [false],
    },
    { validators: zodValidator(loginSchema) },
  );

  async onSubmit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.isSubmitting.set(true);
    const { email, password } = this.form.getRawValue();

    try {
      const profile = await this.auth.login({ email, password });
      this.toast.success({ title: 'Signed in', description: 'Welcome back.' });

      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      const destination =
        returnUrl?.startsWith('/') ? returnUrl : getDefaultRouteForRole(profile.role);
      await this.router.navigateByUrl(destination);
    } catch (error) {
      const message = getApiErrorMessage(error, 'Invalid email or password.');
      if (message.toLowerCase().includes('verify your email')) {
        this.toast.warning({
          title: 'Email not verified',
          description: 'Please verify your email before signing in.',
        });
        await this.router.navigate([ROUTES.AUTH.VERIFY_EMAIL], {
          queryParams: { email },
        });
        return;
      }
      this.toast.error({ title: 'Sign in failed', description: message });
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
