import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { LucideSave, LucideUser } from '@lucide/angular';
import { firstValueFrom } from 'rxjs';
import { AccountsApiService } from '@core/api/accounts-api.service';
import { AuthService } from '@core/services/auth.service';
import { getApiErrorMessage } from '@core/utils/api-error';
import { mediaUrl } from '@core/utils/api-query';
import { ToastService } from '@core/services/toast.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { LoadingComponent, PageHeaderComponent, StatusBadgeComponent } from '@shared/components/dashboard';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    LucideSave,
    LucideUser,
    PageHeaderComponent,
    LoadingComponent,
    StatusBadgeComponent,
  ],
  template: `
    <div class="space-y-6 max-w-3xl">
      <app-page-header title="Profile settings" description="Manage your admin account and personal information" />

      @if (loading()) {
        <app-loading message="Loading profile..." />
      } @else {
        <div class="rounded-xl border border-border bg-card p-6 shadow-sm space-y-6">
          <div class="flex items-center gap-4">
            <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary overflow-hidden">
              @if (profileImage()) {
                <img [src]="profileImage()" alt="Profile" class="h-full w-full object-cover" />
              } @else {
                <svg lucideUser class="w-8 h-8"></svg>
              }
            </div>
            <div>
              <p class="font-bold text-lg">{{ auth.user()?.full_name || auth.user()?.username }}</p>
              <p class="text-sm text-muted-foreground">{{ auth.user()?.email }}</p>
              <app-status-badge class="mt-2 inline-block" [label]="auth.user()?.role ?? 'user'" variant="info" />
            </div>
          </div>

          <form [formGroup]="form" (ngSubmit)="save()" class="space-y-4">
            <div class="grid sm:grid-cols-2 gap-4">
              <div>
                <label hlmLabel>Username</label>
                <input hlmInput [value]="auth.user()?.username" class="mt-2 bg-muted" disabled />
              </div>
              <div>
                <label hlmLabel>Email</label>
                <input hlmInput [value]="auth.user()?.email" class="mt-2 bg-muted" disabled />
              </div>
            </div>
            <div>
              <label hlmLabel>Full name</label>
              <input hlmInput formControlName="full_name" class="mt-2" />
            </div>
            <div>
              <label hlmLabel>Address</label>
              <textarea formControlName="address" rows="2" class="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"></textarea>
            </div>
            <div class="grid sm:grid-cols-2 gap-4">
              <div><label hlmLabel>City</label><input hlmInput formControlName="city" class="mt-2" /></div>
              <div><label hlmLabel>Country</label><input hlmInput formControlName="country" class="mt-2" /></div>
            </div>
            <div>
              <label hlmLabel>Profile photo</label>
              <input type="file" accept="image/*" class="mt-2 block w-full text-sm" (change)="onImageChange($event)" />
            </div>
            <button hlmBtn type="submit" class="gap-2" [disabled]="saving()">
              <svg lucideSave class="w-4 h-4"></svg>
              {{ saving() ? 'Saving...' : 'Save changes' }}
            </button>
          </form>
        </div>
      }
    </div>
  `,
})
export class SettingsPageComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(AccountsApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly profileImage = signal('');
  private imageFile: File | null = null;

  readonly form = this.fb.nonNullable.group({
    full_name: [''],
    address: [''],
    city: [''],
    country: [''],
  });

  async ngOnInit(): Promise<void> {
    try {
      const profile = await firstValueFrom(this.api.getProfile());
      this.form.patchValue({
        full_name: profile.full_name ?? '',
        address: profile.address ?? '',
        city: profile.city ?? '',
        country: profile.country ?? '',
      });
      if (profile.profile_image) this.profileImage.set(mediaUrl(profile.profile_image));
    } finally {
      this.loading.set(false);
    }
  }

  protected onImageChange(event: Event): void {
    this.imageFile = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  protected async save(): Promise<void> {
    this.saving.set(true);
    try {
      const fd = new FormData();
      const v = this.form.getRawValue();
      fd.append('full_name', v.full_name);
      fd.append('address', v.address);
      fd.append('city', v.city);
      fd.append('country', v.country);
      if (this.imageFile) fd.append('profile_image', this.imageFile);

      const profile = await firstValueFrom(this.api.updateProfile(fd));
      this.auth.user.set(profile);
      if (profile.profile_image) this.profileImage.set(mediaUrl(profile.profile_image));
      this.toast.success({ title: 'Profile updated' });
    } catch (error) {
      this.toast.error({ title: 'Save failed', description: getApiErrorMessage(error) });
    } finally {
      this.saving.set(false);
    }
  }
}
