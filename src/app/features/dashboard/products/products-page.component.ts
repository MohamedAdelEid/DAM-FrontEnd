import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucidePencil, LucideTrash2 } from '@lucide/angular';
import { debounceTime, Subject } from 'rxjs';
import { ProductsApiService } from '@core/api/products-api.service';
import { Category, Product } from '@core/models/catalog.models';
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
  selector: 'app-products-page',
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
        title="Products"
        description="Manage product listings, pricing, and inventory"
        actionLabel="Add product"
        (actionClick)="openCreate()"
      />

      <div class="rounded-xl border border-border overflow-hidden bg-card">
        <app-table-toolbar [search]="search()" placeholder="Search products..." (searchChange)="onSearchChange($event)">
          <div class="flex flex-col gap-1.5 min-w-[160px]">
            <label class="text-xs text-muted-foreground font-medium">Category</label>
            <select class="h-11 rounded-lg border border-border bg-card px-3 text-sm" [value]="categoryFilter()" (change)="onCategoryFilter($event)">
              <option value="">All categories</option>
              @for (cat of categories(); track cat.id) {
                <option [value]="cat.id">{{ cat.name }}</option>
              }
            </select>
          </div>
          <div class="flex flex-col gap-1.5 min-w-[140px]">
            <label class="text-xs text-muted-foreground font-medium">Status</label>
            <select class="h-11 rounded-lg border border-border bg-card px-3 text-sm" [value]="activeFilter()" (change)="onActiveFilter($event)">
              <option value="">All</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </app-table-toolbar>

        @if (loading()) {
          <app-loading />
        } @else {
          <app-data-table [columns]="columns" [data]="items()" [trackBy]="trackBy" emptyMessage="No products found.">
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
          itemLabel="products"
          (pageChange)="onPageChange($event)"
          (pageSizeChange)="onPageSizeChange($event)"
        />
      }

      @if (formOpen()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" (click)="closeForm()"></div>
          <div class="relative w-full max-w-lg rounded-xl border border-border bg-card p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 class="text-lg font-bold">{{ editing() ? 'Edit product' : 'Add product' }}</h3>
            <form [formGroup]="form" (ngSubmit)="save()" class="mt-5 space-y-4">
              <div>
                <label hlmLabel for="prod-name">Name</label>
                <input hlmInput id="prod-name" formControlName="name" class="mt-2" />
              </div>
              <div>
                <label hlmLabel for="prod-desc">Description</label>
                <textarea id="prod-desc" formControlName="description" rows="3" class="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"></textarea>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label hlmLabel for="prod-price">Price</label>
                  <input hlmInput id="prod-price" type="number" step="0.01" formControlName="price" class="mt-2" />
                </div>
                <div>
                  <label hlmLabel for="prod-stock">Stock</label>
                  <input hlmInput id="prod-stock" type="number" formControlName="stock" class="mt-2" />
                </div>
              </div>
              <div>
                <label hlmLabel for="prod-cat">Category</label>
                <select id="prod-cat" formControlName="category" class="mt-2 w-full h-10 rounded-lg border border-input bg-background px-3 text-sm">
                  @for (cat of categories(); track cat.id) {
                    <option [value]="cat.id">{{ cat.name }}</option>
                  }
                </select>
              </div>
              <div class="flex items-center gap-2">
                <hlm-checkbox id="prod-active" formControlName="is_active" />
                <label for="prod-active" class="text-sm">Active</label>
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
        title="Delete product"
        [description]="pendingDelete() ? 'Delete «' + pendingDelete()!.name + '» permanently?' : ''"
        [loading]="deleteLoading()"
        (confirm)="confirmDelete()"
        (cancelled)="deleteOpen.set(false)"
      />
    </div>
  `,
})
export class ProductsPageComponent implements OnInit {
  private readonly api = inject(ProductsApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly items = signal<Product[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly search = signal('');
  protected readonly categoryFilter = signal('');
  protected readonly activeFilter = signal('');
  protected readonly currentPage = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly totalPages = signal(1);
  protected readonly totalItems = signal(0);
  protected readonly formOpen = signal(false);
  protected readonly editing = signal<Product | null>(null);
  protected readonly deleteOpen = signal(false);
  protected readonly pendingDelete = signal<Product | null>(null);
  protected readonly deleteLoading = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    price: ['0', Validators.required],
    stock: [0, Validators.required],
    category: [0, Validators.required],
    is_active: [true],
  });

  protected readonly columns: TableColumn<Product>[] = [
    { key: 'name', header: 'Name', cell: (r) => r.name },
    { key: 'category', header: 'Category', cell: (r) => r.category_name },
    { key: 'seller', header: 'Seller', cell: (r) => r.seller_store_name },
    { key: 'price', header: 'Price', cell: (r) => `$${r.price}` },
    { key: 'stock', header: 'Stock', cell: (r) => String(r.stock) },
    { key: 'status', header: 'Status', cell: (r) => (r.is_active ? 'Active' : 'Inactive') },
  ];

  protected trackBy = (row: Product) => row.id;

  ngOnInit(): void {
    this.loadCategories();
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

  protected onCategoryFilter(event: Event): void {
    this.categoryFilter.set((event.target as HTMLSelectElement).value);
    this.currentPage.set(1);
    this.fetchList();
  }

  protected onActiveFilter(event: Event): void {
    this.activeFilter.set((event.target as HTMLSelectElement).value);
    this.currentPage.set(1);
    this.fetchList();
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
    const firstCat = this.categories()[0]?.id ?? 0;
    this.form.reset({ name: '', description: '', price: '0', stock: 0, category: firstCat, is_active: true });
    this.formOpen.set(true);
  }

  protected openEdit(row: Product): void {
    this.editing.set(row);
    this.form.patchValue({
      name: row.name,
      description: row.description ?? '',
      price: row.price,
      stock: row.stock,
      category: row.category,
      is_active: row.is_active,
    });
    this.formOpen.set(true);
  }

  protected closeForm(): void {
    if (!this.saving()) this.formOpen.set(false);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const values = this.form.getRawValue();
    const payload = {
      name: values.name,
      description: values.description,
      price: values.price,
      stock: values.stock,
      category: Number(values.category),
      is_active: values.is_active,
    };
    const editing = this.editing();
    const req = editing ? this.api.updateProduct(editing.id, payload) : this.api.createProduct(payload);

    req.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toast.success({ title: editing ? 'Product updated' : 'Product created' });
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

  protected openDelete(row: Product): void {
    this.pendingDelete.set(row);
    this.deleteOpen.set(true);
  }

  protected confirmDelete(): void {
    const row = this.pendingDelete();
    if (!row) return;
    this.deleteLoading.set(true);
    this.api.deleteProduct(row.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toast.success({ title: 'Product deleted' });
        this.deleteOpen.set(false);
        this.deleteLoading.set(false);
        this.fetchList();
      },
      error: (err) => {
        this.toast.error({ title: 'Delete failed', description: getApiErrorMessage(err) });
        this.deleteLoading.set(false);
      },
    });
  }

  private loadCategories(): void {
    this.api.listCategories({ page_size: 100 }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (res) => this.categories.set(res.results),
    });
  }

  private fetchList(): void {
    this.loading.set(true);
    this.api
      .listProducts({
        page: this.currentPage(),
        page_size: this.pageSize(),
        ...(this.search() && { search: this.search() }),
        ...(this.categoryFilter() && { category: this.categoryFilter() }),
        ...(this.activeFilter() && { is_active: this.activeFilter() }),
        ordering: '-created_at',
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
