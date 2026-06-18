import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideShieldCheck, LucideShieldOff } from '@lucide/angular';
import { AccountsApiService } from '@core/api/accounts-api.service';
import { Customer } from '@core/models/customer.models';
import { getApiErrorMessage } from '@core/utils/api-error';
import { ToastService } from '@core/services/toast.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import {
  DataTableComponent,
  LoadingComponent,
  PageHeaderComponent,
  PaginationComponent,
  StatusBadgeComponent,
  TableCellTemplateDirective,
  TableToolbarComponent,
} from '@shared/components/dashboard';
import { TableColumn } from '@shared/components/dashboard';
import { setupPaginatedList } from '@shared/utils/paginated-list';

const CUSTOMER_COLUMNS: TableColumn<Customer>[] = [
  { key: 'name', header: 'Customer', cell: (r) => r.full_name || r.username },
  { key: 'email', header: 'Email', cell: (r) => r.email },
  { key: 'phone', header: 'Phone', cell: (r) => r.phone },
  { key: 'orders', header: 'Orders', cell: (r) => String(r.order_count), className: 'tabular-nums' },
  { key: 'verified', header: 'Verified' },
  { key: 'status', header: 'Status' },
  { key: 'joined', header: 'Joined', cell: (r) => new Date(r.date_joined).toLocaleDateString() },
];

@Component({
  selector: 'app-customers-page',
  standalone: true,
  imports: [
    HlmButtonImports,
    LucideShieldCheck,
    LucideShieldOff,
    PageHeaderComponent,
    TableToolbarComponent,
    DataTableComponent,
    PaginationComponent,
    LoadingComponent,
    StatusBadgeComponent,
    TableCellTemplateDirective,
  ],
  template: `
    <div class="space-y-6">
      <app-page-header title="Customers" description="Manage customer accounts, verification, and access" />

      <div class="rounded-xl border border-border overflow-hidden bg-card">
        <app-table-toolbar [search]="list.search()" placeholder="Search by name, email, or phone..." (searchChange)="list.onSearchChange($event)">
          <div class="flex flex-col gap-1.5 min-w-[140px]">
            <label class="text-xs text-muted-foreground font-medium">Status</label>
            <select class="h-11 rounded-lg border border-border bg-card px-3 text-sm" [value]="activeFilter()" (change)="onActiveFilter($event)">
              <option value="">All</option>
              <option value="true">Active</option>
              <option value="false">Restricted</option>
            </select>
          </div>
        </app-table-toolbar>

        @if (list.loading()) { <app-loading /> }
        @else if (!list.items().length) { <div class="p-10 text-center text-muted-foreground text-sm">No customers found.</div> }
        @else {
          <app-data-table [columns]="columns" [data]="list.items()" [trackBy]="trackBy">
            <ng-template appTableCell="verified" let-row>
              <app-status-badge [label]="row.is_verified ? 'Verified' : 'Unverified'" [variant]="row.is_verified ? 'success' : 'warning'" />
            </ng-template>
            <ng-template appTableCell="status" let-row>
              <app-status-badge [label]="row.is_active ? 'Active' : 'Restricted'" [variant]="row.is_active ? 'info' : 'danger'" />
            </ng-template>
            <ng-template #actions let-row>
              <div class="flex items-center gap-2">
                <button hlmBtn size="sm" variant="outline" class="h-8 gap-1" [disabled]="actionId() === row.id" (click)="toggleActive(row)">
                  @if (row.is_active) { <svg lucideShieldOff class="w-3.5 h-3.5"></svg> Restrict }
                  @else { <svg lucideShieldCheck class="w-3.5 h-3.5"></svg> Activate }
                </button>
              </div>
            </ng-template>
          </app-data-table>
        }
      </div>

      @if (list.totalItems() > 0) {
        <app-pagination [currentPage]="list.currentPage()" [totalPages]="list.totalPages()" [pageSize]="list.pageSize()" [totalItems]="list.totalItems()" itemLabel="customers" (pageChange)="list.onPageChange($event)" (pageSizeChange)="list.onPageSizeChange($event)" />
      }
    </div>
  `,
})
export class CustomersPageComponent implements OnInit {
  private readonly api = inject(AccountsApiService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly columns = CUSTOMER_COLUMNS;
  protected readonly trackBy = (row: Customer) => row.id;
  protected readonly activeFilter = signal('');
  protected readonly actionId = signal<number | null>(null);

  protected readonly list = setupPaginatedList<Customer>({
    destroyRef: this.destroyRef,
    fetch: (params) => this.api.listCustomers(params),
    getExtraParams: () => (this.activeFilter() ? { is_active: this.activeFilter() } : {}),
  });

  ngOnInit(): void { this.list.load(); }

  protected onActiveFilter(event: Event): void {
    this.activeFilter.set((event.target as HTMLSelectElement).value);
    this.list.resetPage();
    this.list.load();
  }

  protected toggleActive(row: Customer): void {
    this.actionId.set(row.id);
    this.api.updateCustomer(row.id, { is_active: !row.is_active }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toast.success({ title: row.is_active ? 'Customer restricted' : 'Customer activated' });
        this.actionId.set(null);
        this.list.load();
      },
      error: (err) => {
        this.toast.error({ title: 'Update failed', description: getApiErrorMessage(err) });
        this.actionId.set(null);
      },
    });
  }
}
