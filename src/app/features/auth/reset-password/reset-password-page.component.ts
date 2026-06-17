import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgmMotionDirective } from '@scripttype/ng-motion';
import { LucideArrowRight, LucideLock, LucideMail } from '@lucide/angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { ROUTES } from '@core/constants/routes';
import { AuthService } from '@core/services/auth.service';
import { ToastService } from '@core/services/toast.service';
import { getApiErrorMessage } from '@core/utils/api-error';
import { getZodError, zodValidator } from '@core/validators/zod-validator';
import { FieldErrorComponent } from '@shared/components/field-error.component';
import { fieldTransition } from '@layouts/dashboard/constants/animations';
import { resetPasswordSchema } from './reset-password.schema';

@Component({
  selector: 'app-reset-password-page',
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
    FieldErrorComponent,
  ],
  template: `
    <div ngmMotion [initial]="{ opacity: 0, y: 20 }" [animate]="{ opacity: 1, y: 0 }" [transition]="{ duration: 0.5, ease: 'easeOut' }" class="auth-card">
      <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(0)" class="mb-8 max-w-[430px]">
        <h1 class="font-extrabold text-center leading-tight text-foreground text-[30px]">Reset password</h1>
        <p class="font-normal text-center text-muted-foreground text-base mt-3">Choose a new password for your account.</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="max-w-[430px]">
        <div class="space-y-5">
          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(1)">
            <label hlmLabel for="new-password-email" class="text-sm font-bold">Email</label>
            <div class="relative mt-2">
              <svg lucideMail class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="new-password-email" type="email" formControlName="email" class="auth-input" readonly />
            </div>
          </div>

          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(2)">
            <label hlmLabel for="new-password" class="text-sm font-bold">New password</label>
            <div class="relative mt-2">
              <svg lucideLock class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="new-password" type="password" formControlName="password" placeholder="Enter new password" class="auth-input" />
            </div>
            <app-field-error [message]="getZodError(form.controls.password)" />
          </div>

          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(3)">
            <label hlmLabel for="confirm-new-password" class="text-sm font-bold">Confirm password</label>
            <div class="relative mt-2">
              <svg lucideLock class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="confirm-new-password" type="password" formControlName="confirmPassword" placeholder="Re-enter password" class="auth-input" />
            </div>
            <app-field-error [message]="getZodError(form.controls.confirmPassword)" />
          </div>
        </div>

        <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(4)" class="mt-6">
          <button hlmBtn type="submit" class="w-full h-12 text-base font-bold" [disabled]="isSubmitting()">
            @if (isSubmitting()) {
              Updating password...
            } @else {
              <span class="inline-flex items-center gap-2">
                Update password
                <svg lucideArrowRight class="w-5 h-5"></svg>
              </span>
            }
          </button>
        </div>
      </form>

      <p class="mt-6 text-center">
        <a [routerLink]="routes.AUTH.LOGIN" class="text-primary hover:underline">Back to sign in</a>
      </p>
    </div>
  `,
})
export class ResetPasswordPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  protected readonly routes = ROUTES;
  protected readonly fieldTransition = fieldTransition;
  protected readonly getZodError = getZodError;
  protected readonly isSubmitting = signal(false);

  readonly form = this.fb.nonNullable.group(
    {
      email: ['', Validators.required],
      reset_token: ['', Validators.required],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
    },
    { validators: zodValidator(resetPasswordSchema) },
  );

  ngOnInit(): void {
    const email = this.route.snapshot.queryParamMap.get('email') ?? '';
    const resetToken = this.route.snapshot.queryParamMap.get('reset_token') ?? '';
    this.form.patchValue({ email, reset_token: resetToken });
  }

  async onSubmit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.isSubmitting.set(true);
    const { confirmPassword: _confirmPassword, ...payload } = this.form.getRawValue();

    try {
      const result = await this.auth.resetPassword(payload);
      this.toast.success({ title: 'Password updated', description: result.detail });
      await this.router.navigate([ROUTES.AUTH.LOGIN]);
    } catch (error) {
      this.toast.error({
        title: 'Reset failed',
        description: getApiErrorMessage(error, 'Could not reset your password.'),
      });
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
