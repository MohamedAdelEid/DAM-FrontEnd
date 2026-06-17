import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideCheck, LucideTrash2, LucideX } from '@lucide/angular';
import { debounceTime, Subject } from 'rxjs';
import { VendorsApiService } from '@core/api/vendors-api.service';
import { Seller } from '@core/models/catalog.models';
import { getApiErrorMessage } from '@core/utils/api-error';
import { ToastService } from '@core/services/toast.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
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
  selector: 'app-sellers-page',
  standalone: true,
  imports: [
    HlmButtonImports,
    LucideCheck,
    LucideX,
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
        title="Sellers"
        description="Review, approve, and manage vendor stores on the marketplace"
      />

      <div class="rounded-xl border border-border overflow-hidden bg-card">
        <app-table-toolbar [search]="search()" placeholder="Search sellers..." (searchChange)="onSearchChange($event)">
          <div class="flex flex-col gap-1.5 min-w-[140px]">
            <label class="text-xs text-muted-foreground font-medium">Approval</label>
            <select class="h-11 rounded-lg border border-border bg-card px-3 text-sm" [value]="approvedFilter()" (change)="onApprovedFilter($event)">
              <option value="">All</option>
              <option value="true">Approved</option>
              <option value="false">Pending</option>
            </select>
          </div>
        </app-table-toolbar>

        @if (loading()) {
          <app-loading />
        } @else {
          <app-data-table [columns]="columns" [data]="items()" [trackBy]="trackBy" emptyMessage="No sellers found.">
            <ng-template #actions let-row>
              <div class="flex items-center gap-2">
                @if (!row.is_approved) {
                  <button hlmBtn size="sm" variant="outline" class="gap-1 h-8" (click)="toggleApproval(row, true)" [disabled]="actionLoading() === row.id">
                    <svg lucideCheck class="w-3.5 h-3.5"></svg>
                    Approve
                  </button>
                } @else {
                  <button hlmBtn size="sm" variant="outline" class="gap-1 h-8" (click)="toggleApproval(row, false)" [disabled]="actionLoading() === row.id">
                    <svg lucideX class="w-3.5 h-3.5"></svg>
                    Revoke
                  </button>
                }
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
          itemLabel="sellers"
          (pageChange)="onPageChange($event)"
          (pageSizeChange)="onPageSizeChange($event)"
        />
      }

      <app-confirm-delete-modal
        [open]="deleteOpen()"
        title="Delete seller"
        [description]="pendingDelete() ? 'Delete store «' + pendingDelete()!.store_name + '» and all related data?' : ''"
        [loading]="deleteLoading()"
        (confirm)="confirmDelete()"
        (cancelled)="deleteOpen.set(false)"
      />
    </div>
  `,
})
export class SellersPageComponent implements OnInit {
  private readonly api = inject(VendorsApiService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  protected readonly loading = signal(true);
  protected readonly items = signal<Seller[]>([]);
  protected readonly search = signal('');
  protected readonly approvedFilter = signal('');
  protected readonly currentPage = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly totalPages = signal(1);
  protected readonly totalItems = signal(0);
  protected readonly actionLoading = signal<number | null>(null);
  protected readonly deleteOpen = signal(false);
  protected readonly pendingDelete = signal<Seller | null>(null);
  protected readonly deleteLoading = signal(false);

  protected readonly columns: TableColumn<Seller>[] = [
    { key: 'store', header: 'Store', cell: (r) => r.store_name },
    { key: 'user', header: 'Owner', cell: (r) => r.user_username },
    { key: 'products', header: 'Products', cell: (r) => String(r.product_count) },
    { key: 'status', header: 'Status', cell: (r) => (r.is_approved ? 'Approved' : 'Pending') },
  ];

  protected trackBy = (row: Seller) => row.id;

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

  protected onApprovedFilter(event: Event): void {
    this.approvedFilter.set((event.target as HTMLSelectElement).value);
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

  protected toggleApproval(row: Seller, approved: boolean): void {
    this.actionLoading.set(row.id);
    this.api
      .updateSeller(row.id, { is_approved: approved })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toast.success({ title: approved ? 'Seller approved' : 'Approval revoked' });
          this.actionLoading.set(null);
          this.fetchList();
        },
        error: (err) => {
          this.toast.error({ title: 'Update failed', description: getApiErrorMessage(err) });
          this.actionLoading.set(null);
        },
      });
  }

  protected openDelete(row: Seller): void {
    this.pendingDelete.set(row);
    this.deleteOpen.set(true);
  }

  protected confirmDelete(): void {
    const row = this.pendingDelete();
    if (!row) return;
    this.deleteLoading.set(true);
    this.api.deleteSeller(row.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toast.success({ title: 'Seller deleted' });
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

  private fetchList(): void {
    this.loading.set(true);
    this.api
      .listSellers({
        page: this.currentPage(),
        page_size: this.pageSize(),
        ...(this.search() && { search: this.search() }),
        ...(this.approvedFilter() && { is_approved: this.approvedFilter() }),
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
