import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucidePencil, LucideTrash2 } from '@lucide/angular';
import { debounceTime, Subject } from 'rxjs';
import { ProductsApiService } from '@core/api/products-api.service';
import { Category } from '@core/models/catalog.models';
import { getApiErrorMessage } from '@core/utils/api-error';
import { ToastService } from '@core/services/toast.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import {
  ConfirmDeleteModalComponent,
  DataTableComponent,
  LoadingComponent,
  PageHeaderComponent,
  PaginationComponent,
  TableColumn,
  TableToolbarComponent,
} from '@shared/components/dashboard';

@Component({
  selector: 'app-categories-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    HlmCheckboxImports,
    LucidePencil,
    LucideTrash2,
    PageHeaderComponent,
    TableToolbarComponent,
    DataTableComponent,
    PaginationComponent,
    LoadingComponent,
    ConfirmDeleteModalComponent,
  ],
  template: `
    <div class="space-y-6">
      <app-page-header
        title="Categories"
        description="Manage product categories displayed on the storefront"
        actionLabel="Add category"
        (actionClick)="openCreate()"
      />

      <div class="rounded-xl border border-border overflow-hidden bg-card">
        <app-table-toolbar
          [search]="search()"
          placeholder="Search categories..."
          (searchChange)="onSearchChange($event)"
        />
        @if (loading()) {
          <app-loading />
        } @else {
          <app-data-table
            [columns]="columns"
            [data]="items()"
            [trackBy]="trackBy"
            emptyMessage="No categories yet. Add your first category."
          >
            <ng-template #actions let-row>
              <div class="flex items-center gap-2">
                <button type="button" class="p-2 rounded-lg hover:bg-muted" (click)="openEdit(row)">
                  <svg lucidePencil class="w-4 h-4"></svg>
                </button>
                <button type="button" class="p-2 rounded-lg hover:bg-destructive/10 text-destructive" (click)="openDelete(row)">
                  <svg lucideTrash2 class="w-4 h-4"></svg>
                </button>
              </div>
            </ng-template>
          </app-data-table>
        }
      </div>

      @if (totalItems() > 0) {
        <app-pagination
          [currentPage]="currentPage()"
          [totalPages]="totalPages()"
          [pageSize]="pageSize()"
          [totalItems]="totalItems()"
          itemLabel="categories"
          (pageChange)="onPageChange($event)"
          (pageSizeChange)="onPageSizeChange($event)"
        />
      }

      @if (formOpen()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" (click)="closeForm()"></div>
          <div class="relative w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-xl">
            <h3 class="text-lg font-bold">{{ editing() ? 'Edit category' : 'Add category' }}</h3>
            <form [formGroup]="form" (ngSubmit)="save()" class="mt-5 space-y-4">
              <div>
                <label hlmLabel for="cat-name">Name</label>
                <input hlmInput id="cat-name" formControlName="name" class="mt-2" />
              </div>
              <div>
                <label hlmLabel for="cat-slug">Slug</label>
                <input hlmInput id="cat-slug" formControlName="slug" class="mt-2" placeholder="auto-generated if empty" />
              </div>
              <div>
                <label hlmLabel for="cat-desc">Description</label>
                <textarea id="cat-desc" formControlName="description" rows="3" class="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"></textarea>
              </div>
              <div class="flex items-center gap-2">
                <hlm-checkbox id="cat-active" formControlName="is_active" />
                <label for="cat-active" class="text-sm">Active</label>
              </div>
              <div>
                <label hlmLabel for="cat-image">Image</label>
                <input id="cat-image" type="file" accept="image/*" class="mt-2 block w-full text-sm" (change)="onImageChange($event)" />
              </div>
              <div class="flex justify-end gap-3 pt-2">
                <button hlmBtn variant="outline" type="button" (click)="closeForm()" [disabled]="saving()">Cancel</button>
                <button hlmBtn type="submit" [disabled]="saving()">{{ saving() ? 'Saving...' : 'Save' }}</button>
              </div>
            </form>
          </div>
        </div>
      }

      <app-confirm-delete-modal
        [open]="deleteOpen()"
        title="Delete category"
        [description]="pendingDelete() ? 'Are you sure you want to delete «' + pendingDelete()!.name + '»?' : ''"
        [loading]="deleteLoading()"
        (confirm)="confirmDelete()"
        (cancelled)="deleteOpen.set(false)"
      />
    </div>
  `,
})
export class CategoriesPageComponent implements OnInit {
  private readonly api = inject(ProductsApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly items = signal<Category[]>([]);
  protected readonly search = signal('');
  protected readonly currentPage = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly totalPages = signal(1);
  protected readonly totalItems = signal(0);
  protected readonly formOpen = signal(false);
  protected readonly editing = signal<Category | null>(null);
  protected readonly deleteOpen = signal(false);
  protected readonly pendingDelete = signal<Category | null>(null);
  protected readonly deleteLoading = signal(false);
  private imageFile: File | null = null;

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    slug: [''],
    description: [''],
    is_active: [true],
  });

  protected readonly columns: TableColumn<Category>[] = [
    { key: 'name', header: 'Name', cell: (r) => r.name },
    { key: 'slug', header: 'Slug', cell: (r) => r.slug },
    { key: 'products', header: 'Products', cell: (r) => String(r.product_count) },
    { key: 'status', header: 'Status', cell: (r) => (r.is_active ? 'Active' : 'Inactive') },
  ];

  protected trackBy = (row: Category) => row.id;

  ngOnInit(): void {
    this.searchSubject.pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef)).subscribe((q) => {
      this.search.set(q);
      this.currentPage.set(1);
      this.fetchList();
    });
    this.fetchList();
  }

  protected onSearchChange(value: string): void {
    this.searchSubject.next(value);
  }

  protected onPageChange(page: number): void {
    this.currentPage.set(page);
    this.fetchList();
  }

  protected onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
    this.fetchList();
  }

  protected openCreate(): void {
    this.editing.set(null);
    this.imageFile = null;
    this.form.reset({ name: '', slug: '', description: '', is_active: true });
    this.formOpen.set(true);
  }

  protected openEdit(row: Category): void {
    this.editing.set(row);
    this.imageFile = null;
    this.form.patchValue({
      name: row.name,
      slug: row.slug,
      description: row.description,
      is_active: row.is_active,
    });
    this.formOpen.set(true);
  }

  protected closeForm(): void {
    if (this.saving()) return;
    this.formOpen.set(false);
  }

  protected onImageChange(event: Event): void {
    this.imageFile = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const fd = new FormData();
    const values = this.form.getRawValue();
    fd.append('name', values.name);
    if (values.slug) fd.append('slug', values.slug);
    fd.append('description', values.description);
    fd.append('is_active', String(values.is_active));
    if (this.imageFile) fd.append('image', this.imageFile);

    const editing = this.editing();
    const req = editing ? this.api.updateCategory(editing.id, fd) : this.api.createCategory(fd);

    req.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toast.success({ title: editing ? 'Category updated' : 'Category created' });
        this.formOpen.set(false);
        this.saving.set(false);
        this.fetchList();
      },
      error: (err) => {
        this.toast.error({ title: 'Save failed', description: getApiErrorMessage(err) });
        this.saving.set(false);
      },
    });
  }

  protected openDelete(row: Category): void {
    this.pendingDelete.set(row);
    this.deleteOpen.set(true);
  }

  protected confirmDelete(): void {
    const row = this.pendingDelete();
    if (!row) return;
    this.deleteLoading.set(true);
    this.api.deleteCategory(row.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toast.success({ title: 'Category deleted' });
        this.deleteOpen.set(false);
        this.pendingDelete.set(null);
        this.deleteLoading.set(false);
        this.fetchList();
      },
      error: (err) => {
        this.toast.error({ title: 'Delete failed', description: getApiErrorMessage(err) });
        this.deleteLoading.set(false);
      },
    });
  }

  private fetchList(): void {
    this.loading.set(true);
    this.api
      .listCategories({
        page: this.currentPage(),
        page_size: this.pageSize(),
        ...(this.search() && { search: this.search() }),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.items.set(res.results);
          this.totalItems.set(res.count);
          this.totalPages.set(Math.max(1, Math.ceil(res.count / this.pageSize())));
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}
