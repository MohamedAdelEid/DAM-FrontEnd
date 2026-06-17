import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgmMotionDirective } from '@scripttype/ng-motion';
import { LucideMail } from '@lucide/angular';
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
import { forgotPasswordSchema } from './forgot-password.schema';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    NgmMotionDirective,
    LucideMail,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    FieldErrorComponent,
  ],
  template: `
    <div ngmMotion [initial]="{ opacity: 0, y: 20 }" [animate]="{ opacity: 1, y: 0 }" [transition]="{ duration: 0.5, ease: 'easeOut' }" class="auth-card">
      <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(0)" class="mb-8 max-w-[430px]">
        <h1 class="font-extrabold text-center leading-tight text-foreground text-[30px]">Forgot password</h1>
        <p class="font-normal text-center text-muted-foreground text-base mt-3">
          Enter your email and we'll send you a 6-digit reset code.
        </p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="max-w-[430px]">
        <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(1)">
          <label hlmLabel for="forgot-email" class="text-sm font-bold">Email</label>
          <div class="relative mt-2">
            <svg lucideMail class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
            <input hlmInput id="forgot-email" type="email" formControlName="email" placeholder="you@example.com" class="auth-input" />
          </div>
          <app-field-error [message]="getZodError(form.controls.email)" />
        </div>

        <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(2)" class="mt-6 flex flex-col gap-4">
          <button hlmBtn type="submit" class="w-full h-12 text-base font-bold" [disabled]="isSubmitting()">
            {{ isSubmitting() ? 'Sending...' : 'Send reset code' }}
          </button>
          <a [routerLink]="routes.AUTH.LOGIN" class="inline-flex items-center justify-center rounded-[10px] font-medium w-full h-12 text-base font-bold border-2 border-primary text-primary bg-transparent hover:bg-primary/10 transition-colors">
            Back to sign in
          </a>
        </div>
      </form>
    </div>
  `,
})
export class ForgotPasswordPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  protected readonly routes = ROUTES;
  protected readonly fieldTransition = fieldTransition;
  protected readonly getZodError = getZodError;
  protected readonly isSubmitting = signal(false);

  readonly form = this.fb.nonNullable.group(
    { email: ['', Validators.required] },
    { validators: zodValidator(forgotPasswordSchema) },
  );

  async onSubmit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.isSubmitting.set(true);
    const { email } = this.form.getRawValue();

    try {
      const result = await this.auth.forgotPassword({ email });
      this.toast.success({ title: 'Check your email', description: result.detail });
      await this.router.navigate([ROUTES.AUTH.VERIFY_RESET_OTP], { queryParams: { email } });
    } catch (error) {
      this.toast.error({
        title: 'Request failed',
        description: getApiErrorMessage(error),
      });
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
