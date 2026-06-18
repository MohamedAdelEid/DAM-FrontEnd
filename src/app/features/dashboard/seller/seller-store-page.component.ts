import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SellerApiService } from '@core/api/seller-api.service';
import { Seller } from '@core/models/catalog.models';
import { getApiErrorMessage } from '@core/utils/api-error';
import { ToastService } from '@core/services/toast.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { LoadingComponent, PageHeaderComponent } from '@shared/components/dashboard';

@Component({
  selector: 'app-seller-store-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    PageHeaderComponent,
    LoadingComponent,
  ],
  template: `
    <div class="space-y-6 max-w-2xl">
      <app-page-header
        [title]="hasStore() ? 'My store' : 'Create your store'"
        [description]="hasStore() ? 'Manage your storefront details and approval status' : 'Set up your seller profile to start listing products'"
      />

      @if (loading()) {
        <app-loading message="Loading store..." />
      } @else {
        @if (store(); as s) {
          <div class="rounded-xl border border-border bg-card p-4 flex items-center justify-between gap-4">
            <div>
              <p class="text-sm text-muted-foreground">Approval status</p>
              <p class="font-bold mt-1">{{ s.is_approved ? 'Approved' : 'Pending review' }}</p>
            </div>
            <span
              class="rounded-full px-3 py-1 text-xs font-semibold"
              [class]="s.is_approved ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'"
            >
              {{ s.is_approved ? 'Live on marketplace' : 'Awaiting admin approval' }}
            </span>
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="save()" class="rounded-xl border border-border bg-card p-6 space-y-5">
          <div>
            <label hlmLabel for="store-name">Store name</label>
            <input hlmInput id="store-name" formControlName="store_name" class="mt-2" placeholder="My Awesome Shop" />
          </div>
          <div>
            <label hlmLabel for="store-desc">Description</label>
            <textarea
              id="store-desc"
              formControlName="description"
              rows="4"
              class="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              placeholder="Tell customers about your store..."
            ></textarea>
          </div>
          <div>
            <label hlmLabel for="store-logo">Store logo</label>
            <input id="store-logo" type="file" accept="image/*" class="mt-2 block w-full text-sm" (change)="onLogoChange($event)" />
            @if (logoPreview()) {
              <img [src]="logoPreview()!" alt="Store logo preview" class="mt-3 h-20 w-20 rounded-xl object-cover border border-border" />
            }
          </div>
          <div class="flex justify-end">
            <button hlmBtn type="submit" [disabled]="saving()">
              {{ saving() ? 'Saving...' : (hasStore() ? 'Save changes' : 'Create store') }}
            </button>
          </div>
        </form>
      }
    </div>
  `,
})
export class SellerStorePageComponent implements OnInit {
  private readonly api = inject(SellerApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly hasStore = signal(false);
  protected readonly store = signal<Seller | null>(null);
  protected readonly logoPreview = signal<string | null>(null);
  private logoFile: File | null = null;

  readonly form = this.fb.nonNullable.group({
    store_name: ['', Validators.required],
    description: [''],
  });

  ngOnInit(): void {
    this.api.getMyStore().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (store) => {
        this.hasStore.set(true);
        this.store.set(store);
        this.form.patchValue({
          store_name: store.store_name,
          description: store.description ?? '',
        });
        if (store.logo) this.logoPreview.set(store.logo);
        this.loading.set(false);
      },
      error: () => {
        this.hasStore.set(false);
        this.store.set(null);
        this.loading.set(false);
      },
    });
  }

  protected onLogoChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.logoFile = file;
    this.logoPreview.set(URL.createObjectURL(file));
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const { store_name, description } = this.form.getRawValue();
    const formData = new FormData();
    formData.append('store_name', store_name);
    formData.append('description', description);
    if (this.logoFile) formData.append('logo', this.logoFile);

    const req = this.hasStore() ? this.api.updateStore(formData) : this.api.createStore(formData);

    req.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (store) => {
        this.hasStore.set(true);
        this.store.set(store);
        this.logoFile = null;
        this.toast.success({
          title: store.is_approved ? 'Store saved' : 'Store submitted',
          description: store.is_approved ? 'Your store is live on the marketplace.' : 'Pending admin approval.',
        });
        this.saving.set(false);
      },
      error: (err) => {
        this.toast.error({ title: 'Save failed', description: getApiErrorMessage(err) });
        this.saving.set(false);
      },
    });
  }
}
