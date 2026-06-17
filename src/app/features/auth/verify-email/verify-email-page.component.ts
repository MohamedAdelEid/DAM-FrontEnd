import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgmMotionDirective } from '@scripttype/ng-motion';
import { LucideMail, LucideShieldCheck } from '@lucide/angular';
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
import { verifyEmailSchema } from './verify-email.schema';

@Component({
  selector: 'app-verify-email-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    NgmMotionDirective,
    LucideMail,
    LucideShieldCheck,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    FieldErrorComponent,
  ],
  template: `
    <div ngmMotion [initial]="{ opacity: 0, y: 20 }" [animate]="{ opacity: 1, y: 0 }" [transition]="{ duration: 0.5, ease: 'easeOut' }" class="auth-card">
      <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(0)" class="mb-8 max-w-[430px]">
        <h1 class="font-extrabold text-center leading-tight text-foreground text-[30px]">Verify email</h1>
        <p class="font-normal text-center text-muted-foreground text-base mt-3">
          Enter the 6-digit code sent to your email address.
        </p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="max-w-[430px]">
        <div class="space-y-5">
          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(1)">
            <label hlmLabel for="verify-email" class="text-sm font-bold">Email</label>
            <div class="relative mt-2">
              <svg lucideMail class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="verify-email" type="email" formControlName="email" class="auth-input" />
            </div>
            <app-field-error [message]="getZodError(form.controls.email)" />
          </div>

          <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(2)">
            <label hlmLabel for="verify-otp" class="text-sm font-bold">Verification code</label>
            <div class="relative mt-2">
              <svg lucideShieldCheck class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"></svg>
              <input hlmInput id="verify-otp" formControlName="otp" maxlength="6" placeholder="123456" class="auth-input tracking-widest" />
            </div>
            <app-field-error [message]="getZodError(form.controls.otp)" />
          </div>
        </div>

        <div ngmMotion [initial]="{ opacity: 0, y: 10 }" [animate]="{ opacity: 1, y: 0 }" [transition]="fieldTransition(3)" class="mt-6 flex flex-col gap-4">
          <button hlmBtn type="submit" class="w-full h-12 text-base font-bold" [disabled]="isSubmitting()">
            {{ isSubmitting() ? 'Verifying...' : 'Verify email' }}
          </button>
          <button type="button" hlmBtn variant="outline" class="w-full h-12" [disabled]="isResending()" (click)="resendCode()">
            {{ isResending() ? 'Sending...' : 'Resend code' }}
          </button>
          <a [routerLink]="routes.AUTH.LOGIN" class="text-center text-sm text-primary hover:underline">Back to sign in</a>
        </div>
      </form>
    </div>
  `,
})
export class VerifyEmailPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  protected readonly routes = ROUTES;
  protected readonly fieldTransition = fieldTransition;
  protected readonly getZodError = getZodError;
  protected readonly isSubmitting = signal(false);
  protected readonly isResending = signal(false);

  readonly form = this.fb.nonNullable.group(
    {
      email: ['', Validators.required],
      otp: ['', Validators.required],
    },
    { validators: zodValidator(verifyEmailSchema) },
  );

  ngOnInit(): void {
    const email = this.route.snapshot.queryParamMap.get('email');
    if (email) {
      this.form.patchValue({ email });
    }
  }

  async onSubmit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.isSubmitting.set(true);
    try {
      const result = await this.auth.verifyEmail(this.form.getRawValue());
      this.toast.success({ title: 'Email verified', description: result.detail });
      await this.router.navigate([ROUTES.AUTH.LOGIN]);
    } catch (error) {
      this.toast.error({
        title: 'Verification failed',
        description: getApiErrorMessage(error, 'Invalid or expired code.'),
      });
    } finally {
      this.isSubmitting.set(false);
    }
  }

  async resendCode(): Promise<void> {
    const email = this.form.controls.email.value;
    if (!email) {
      this.toast.warning({ title: 'Email required', description: 'Enter your email to resend the code.' });
      return;
    }

    this.isResending.set(true);
    try {
      const result = await this.auth.resendVerification({ email });
      this.toast.info({ title: 'Code sent', description: result.detail });
    } catch (error) {
      this.toast.error({
        title: 'Could not resend',
        description: getApiErrorMessage(error),
      });
    } finally {
      this.isResending.set(false);
    }
  }
}
