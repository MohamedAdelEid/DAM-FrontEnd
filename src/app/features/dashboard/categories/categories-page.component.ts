import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucidePencil, LucideTrash2 } from '@lucide/angular';
import { ProductsApiService } from '@core/api/products-api.service';
import { Category } from '@core/models/catalog.models';
import { getApiErrorMessage } from '@core/utils/api-error';
import { mediaUrl } from '@core/utils/api-query';
import { ToastService } from '@core/services/toast.service';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import {
  ConfirmDeleteModalComponent,
  DataTableComponent,
  FormDialogComponent,
  LoadingComponent,
  PageHeaderComponent,
  PaginationComponent,
  StatusBadgeComponent,
  TableCellTemplateDirective,
  TableToolbarComponent,
} from '@shared/components/dashboard';
import { setupPaginatedList } from '@shared/utils/paginated-list';
import { CATEGORY_COLUMNS } from './categories.columns';

@Component({
  selector: 'app-categories-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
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
    FormDialogComponent,
    StatusBadgeComponent,
    TableCellTemplateDirective,
  ],
  template: `
    <div class="space-y-6">
      <app-page-header title="Categories" description="Manage product categories" actionLabel="Add category" (actionClick)="openCreate()" />

      <div class="rounded-xl border border-border overflow-hidden bg-card">
        <app-table-toolbar [search]="list.search()" placeholder="Search categories..." (searchChange)="list.onSearchChange($event)" />
        @if (list.loading()) { <app-loading /> }
        @else if (!list.items().length) { <div class="p-10 text-center text-muted-foreground text-sm">No categories yet.</div> }
        @else {
          <app-data-table [columns]="columns" [data]="list.items()" [trackBy]="trackBy">
            <ng-template appTableCell="status" let-row>
              <app-status-badge [label]="row.is_active ? 'Active' : 'Inactive'" [variant]="row.is_active ? 'success' : 'muted'" />
            </ng-template>
            <ng-template #actions let-row>
              <div class="flex items-center gap-1">
                <button type="button" class="p-2 rounded-lg hover:bg-muted" (click)="openEdit(row)"><svg lucidePencil class="w-4 h-4"></svg></button>
                <button type="button" class="p-2 rounded-lg hover:bg-destructive/10 text-destructive" (click)="openDelete(row)"><svg lucideTrash2 class="w-4 h-4"></svg></button>
              </div>
            </ng-template>
          </app-data-table>
        }
      </div>

      @if (list.totalItems() > 0) {
        <app-pagination [currentPage]="list.currentPage()" [totalPages]="list.totalPages()" [pageSize]="list.pageSize()" [totalItems]="list.totalItems()" itemLabel="categories" (pageChange)="list.onPageChange($event)" (pageSizeChange)="list.onPageSizeChange($event)" />
      }

      <app-form-dialog [open]="formOpen()" [title]="editing() ? 'Edit category' : 'Add category'" [saving]="saving()" (save)="save()" (closed)="closeForm()">
        <form [formGroup]="form" class="space-y-4">
          <div><label hlmLabel>Name</label><input hlmInput formControlName="name" class="mt-2" /></div>
          <div><label hlmLabel>Slug</label><input hlmInput formControlName="slug" class="mt-2" placeholder="Auto-generated if empty" /></div>
          <div><label hlmLabel>Description</label><textarea formControlName="description" rows="3" class="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"></textarea></div>
          <div class="flex items-center gap-2"><hlm-checkbox formControlName="is_active" /><span class="text-sm">Active</span></div>
          <div><label hlmLabel>Image</label><input type="file" accept="image/*" class="mt-2 block w-full text-sm" (change)="onImageChange($event)" /></div>
        </form>
      </app-form-dialog>

      <app-confirm-delete-modal [open]="deleteOpen()" title="Delete category" [description]="pendingDelete() ? 'Delete «' + pendingDelete()!.name + '»?' : ''" [loading]="deleteLoading()" (confirm)="confirmDelete()" (cancelled)="deleteOpen.set(false)" />
    </div>
  `,
})
export class CategoriesPageComponent implements OnInit {
  private readonly api = inject(ProductsApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly columns = CATEGORY_COLUMNS;
  protected readonly mediaUrl = mediaUrl;
  protected readonly trackBy = (row: Category) => row.id;
  protected readonly list = setupPaginatedList<Category>({ destroyRef: this.destroyRef, fetch: (p) => this.api.listCategories(p) });

  protected readonly formOpen = signal(false);
  protected readonly saving = signal(false);
  protected readonly editing = signal<Category | null>(null);
  protected readonly deleteOpen = signal(false);
  protected readonly pendingDelete = signal<Category | null>(null);
  protected readonly deleteLoading = signal(false);
  private imageFile: File | null = null;

  readonly form = this.fb.nonNullable.group({ name: ['', Validators.required], slug: [''], description: [''], is_active: [true] });

  ngOnInit(): void { this.list.load(); }

  protected openCreate(): void { this.editing.set(null); this.imageFile = null; this.form.reset({ name: '', slug: '', description: '', is_active: true }); this.formOpen.set(true); }
  protected openEdit(row: Category): void { this.editing.set(row); this.imageFile = null; this.form.patchValue(row); this.formOpen.set(true); }
  protected closeForm(): void { if (!this.saving()) this.formOpen.set(false); }
  protected onImageChange(e: Event): void { this.imageFile = (e.target as HTMLInputElement).files?.[0] ?? null; }

  protected save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    const fd = new FormData();
    const v = this.form.getRawValue();
    fd.append('name', v.name);
    if (v.slug) fd.append('slug', v.slug);
    fd.append('description', v.description);
    fd.append('is_active', String(v.is_active));
    if (this.imageFile) fd.append('image', this.imageFile);
    const editing = this.editing();
    (editing ? this.api.updateCategory(editing.id, fd) : this.api.createCategory(fd)).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => { this.toast.success({ title: editing ? 'Updated' : 'Created' }); this.formOpen.set(false); this.saving.set(false); this.list.load(); },
      error: (err) => { this.toast.error({ title: 'Save failed', description: getApiErrorMessage(err) }); this.saving.set(false); },
    });
  }

  protected openDelete(row: Category): void { this.pendingDelete.set(row); this.deleteOpen.set(true); }
  protected confirmDelete(): void {
    const row = this.pendingDelete();
    if (!row) return;
    this.deleteLoading.set(true);
    this.api.deleteCategory(row.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => { this.toast.success({ title: 'Deleted' }); this.deleteOpen.set(false); this.deleteLoading.set(false); this.list.load(); },
      error: (err) => { this.toast.error({ title: 'Delete failed', description: getApiErrorMessage(err) }); this.deleteLoading.set(false); },
    });
  }
}
