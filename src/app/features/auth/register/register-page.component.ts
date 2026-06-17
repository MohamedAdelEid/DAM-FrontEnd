import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgmMotionDirective } from '@scripttype/ng-motion';
import {
  LucideArrowRight,
  LucideLock,
  LucideMail,
  LucidePhone,
  LucideShoppingBag,
  LucideStore,
  LucideUser,
} from '@lucide/angular';
import type { RegisterRole } from '@core/models/auth.models';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { ROUTES } from '@core/constants/routes';
import { AuthService } from '@core/services/auth.service';
import { ToastService } from '@core/services/toast.service';
import { getApiErrorMessage } from '@core/utils/api-error';
import { getZodError, zodValidator } from '@core/validators/zod-validator';
import { FieldErrorComponent } from '@shared/components/field-error.component';
import { fieldTransition } from '@layouts/dashboard/constants/animations';
import { registerSchema } from './register.schema';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    NgmMotionDirective,
    LucideUser,
    LucideMail,
    LucidePhone,
    LucideLock,
    LucideStore,
    LucideShoppingBag,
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
        <h1 class="font-extrabold text-center leading-tight text-foreground text-[30px]">Create account</h1>
        <p class="font-normal text-center text-muted-foreground text-base mt-3">Start managing your ecommerce store</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="max-w-[430px]">
        <div class="space-y-5">
          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(1)">
            <label hlmLabel for="register-username" class="text-sm font-bold">Username</label>
            <div class="relative mt-2">
              <svg lucideUser class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="register-username" formControlName="username" placeholder="johndoe" class="auth-input" />
            </div>
            <app-field-error [message]="getZodError(form.controls.username)" />
          </div>

          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(2)">
            <label hlmLabel for="register-email" class="text-sm font-bold">Email</label>
            <div class="relative mt-2">
              <svg lucideMail class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="register-email" type="email" formControlName="email" placeholder="you@example.com" class="auth-input" />
            </div>
            <app-field-error [message]="getZodError(form.controls.email)" />
          </div>

          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(3)">
            <label hlmLabel for="register-phone" class="text-sm font-bold">Phone</label>
            <div class="relative mt-2">
              <svg lucidePhone class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="register-phone" formControlName="phone" placeholder="+1234567890" class="auth-input" />
            </div>
            <app-field-error [message]="getZodError(form.controls.phone)" />
          </div>

          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(4)">
            <label hlmLabel for="register-password" class="text-sm font-bold">Password</label>
            <div class="relative mt-2">
              <svg lucideLock class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="register-password" type="password" formControlName="password" placeholder="Enter password" class="auth-input" />
            </div>
            <app-field-error [message]="getZodError(form.controls.password)" />
          </div>

          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(5)">
            <label hlmLabel for="register-confirm-password" class="text-sm font-bold">Confirm password</label>
            <div class="relative mt-2">
              <svg lucideLock class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="register-confirm-password" type="password" formControlName="confirmPassword" placeholder="Re-enter password" class="auth-input" />
            </div>
            <app-field-error [message]="getZodError(form.controls.confirmPassword)" />
          </div>

          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(6)">
            <label class="text-sm font-bold">Account type</label>
            <div class="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                (click)="selectRole('seller')"
                class="role-option"
                [class.role-option--active]="form.controls.role.value === 'seller'"
              >
                <span class="role-option__icon">
                  <svg lucideStore class="w-5 h-5"></svg>
                </span>
                <span class="role-option__title">Seller</span>
                <span class="role-option__hint">Sell products on the platform</span>
              </button>
              <button
                type="button"
                (click)="selectRole('customer')"
                class="role-option"
                [class.role-option--active]="form.controls.role.value === 'customer'"
              >
                <span class="role-option__icon">
                  <svg lucideShoppingBag class="w-5 h-5"></svg>
                </span>
                <span class="role-option__title">Customer</span>
                <span class="role-option__hint">Browse and buy products</span>
              </button>
            </div>
            <app-field-error [message]="getZodError(form.controls.role)" />
          </div>
        </div>

        <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(7)" class="mt-5">
          <div class="flex items-center gap-2.5">
            <hlm-checkbox id="register-terms" formControlName="terms" />
            <label for="register-terms" class="text-sm cursor-pointer select-none">
              I agree to the <span class="text-primary">Terms of Service</span> and
              <span class="text-primary">Privacy Policy</span>
            </label>
          </div>
          <app-field-error [message]="getZodError(form.controls.terms)" />
        </div>

        <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(8)" class="mt-4">
          <button hlmBtn type="submit" class="w-full h-12 text-base font-bold" [disabled]="isSubmitting()">
            @if (isSubmitting()) {
              Creating account...
            } @else {
              <span class="inline-flex items-center gap-2">
                Create account
                <svg lucideArrowRight class="w-5 h-5"></svg>
              </span>
            }
          </button>
        </div>
      </form>

      <p ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(9)" class="mt-6 text-center text-base text-muted-foreground">
        Already have an account?
        <a [routerLink]="routes.AUTH.LOGIN" class="text-primary font-bold hover:underline">Sign in</a>
      </p>
    </div>
  `,
})
export class RegisterPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly routes = ROUTES;
  protected readonly fieldTransition = fieldTransition;
  protected readonly getZodError = getZodError;
  protected readonly isSubmitting = signal(false);

  readonly form = this.fb.nonNullable.group(
    {
      username: ['', Validators.required],
      email: ['', Validators.required],
      phone: ['', Validators.required],
      role: ['customer' as RegisterRole, Validators.required],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
      terms: [false],
    },
    { validators: zodValidator(registerSchema) },
  );

  selectRole(role: RegisterRole): void {
    this.form.controls.role.setValue(role);
    this.form.controls.role.markAsTouched();
  }

  async onSubmit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.isSubmitting.set(true);
    const { confirmPassword: _confirmPassword, terms: _terms, ...payload } = this.form.getRawValue();

    try {
      await this.auth.register(payload);
      this.toast.success({
        title: 'Account created',
        description: 'Check your email for the 6-digit verification code.',
      });
      await this.router.navigate([ROUTES.AUTH.VERIFY_EMAIL], {
        queryParams: { email: payload.email },
      });
    } catch (error) {
      this.toast.error({
        title: 'Registration failed',
        description: getApiErrorMessage(error, 'Could not create your account.'),
      });
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
