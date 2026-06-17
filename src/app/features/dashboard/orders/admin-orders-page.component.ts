import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideChevronDown, LucideChevronUp, LucideXCircle } from '@lucide/angular';
import { debounceTime, Subject } from 'rxjs';
import { OrdersApiService } from '@core/api/orders-api.service';
import { ORDER_STATUS_COLORS, ORDER_STATUS_OPTIONS, Order, OrderStatus } from '@core/models/commerce.models';
import { getApiErrorMessage } from '@core/utils/api-error';
import { ToastService } from '@core/services/toast.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import {
  DataTableComponent,
  LoadingComponent,
  PageHeaderComponent,
  PaginationComponent,
  TableColumn,
  TableToolbarComponent,
} from '@shared/components/dashboard';

@Component({
  selector: 'app-admin-orders-page',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    HlmButtonImports,
    LucideChevronDown,
    LucideChevronUp,
    LucideXCircle,
    PageHeaderComponent,
    TableToolbarComponent,
    DataTableComponent,
    PaginationComponent,
    LoadingComponent,
  ],
  template: `
    <div class="space-y-6">
      <app-page-header title="Orders" description="Manage all customer orders, update status, and process shipments" />

      <div class="rounded-xl border border-border overflow-hidden bg-card">
        <app-table-toolbar [search]="search()" placeholder="Search by order ID or customer..." (searchChange)="onSearchChange($event)">
          <div class="flex flex-col gap-1.5 min-w-[160px]">
            <label class="text-xs text-muted-foreground font-medium">Status</label>
            <select class="h-11 rounded-lg border border-border bg-card px-3 text-sm" [value]="statusFilter()" (change)="onStatusFilter($event)">
              <option value="">All statuses</option>
              @for (opt of statusOptions; track opt.value) {
                <option [value]="opt.value">{{ opt.label }}</option>
              }
            </select>
          </div>
        </app-table-toolbar>

        @if (loading()) {
          <app-loading />
        } @else {
          <app-data-table [columns]="columns" [data]="items()" [trackBy]="trackBy" emptyMessage="No orders found.">
            <ng-template #actions let-row>
              <div class="flex items-center gap-2">
                <select
                  class="h-9 rounded-lg border border-border bg-card px-2 text-xs"
                  [value]="row.status"
                  [disabled]="updatingId() === row.id"
                  (change)="onStatusChange(row.id, $event)"
                >
                  @for (opt of statusOptions; track opt.value) {
                    <option [value]="opt.value">{{ opt.label }}</option>
                  }
                </select>
                <button type="button" class="p-2 rounded-lg hover:bg-muted" (click)="toggleDetail(row.id)">
                  @if (expandedId() === row.id) {
                    <svg lucideChevronUp class="w-4 h-4"></svg>
                  } @else {
                    <svg lucideChevronDown class="w-4 h-4"></svg>
                  }
                </button>
              </div>
            </ng-template>
          </app-data-table>
        }
      </div>

      @if (expandedOrder(); as order) {
        <div class="rounded-xl border border-border bg-card p-6 space-y-4">
          <div class="flex flex-wrap justify-between gap-3">
            <div>
              <h3 class="font-bold text-lg">Order #{{ order.id }} details</h3>
              <p class="text-sm text-muted-foreground">{{ order.user_username }} · {{ order.user_email }}</p>
            </div>
            <span class="rounded-full px-3 py-1 text-xs font-semibold h-fit" [class]="statusClass(order.status)">{{ order.status_display }}</span>
          </div>
          <div class="divide-y divide-border">
            @for (item of order.items; track item.id) {
              <div class="flex justify-between py-3 text-sm">
                <div>
                  <p class="font-medium">{{ item.product?.name ?? 'Deleted product' }}</p>
                  <p class="text-muted-foreground text-xs">{{ item.seller_store_name ?? '—' }} · Qty {{ item.quantity }}</p>
                </div>
                <span class="font-semibold">{{ item.subtotal | currency }}</span>
              </div>
            }
          </div>
          <div class="flex flex-wrap justify-between items-center gap-3 border-t border-border pt-4 text-sm">
            <div class="space-y-1">
              <p>Subtotal: {{ order.subtotal | currency }}</p>
              <p>Shipping: {{ order.shipping_cost | currency }}</p>
              <p class="font-bold text-base">Total: {{ order.total | currency }}</p>
              <p class="text-muted-foreground text-xs">{{ order.created_at | date: 'medium' }}</p>
            </div>
            @if (canCancel(order)) {
              <button hlmBtn variant="outline" size="sm" class="gap-1 text-destructive" [disabled]="updatingId() === order.id" (click)="cancelOrder(order.id)">
                <svg lucideXCircle class="w-4 h-4"></svg>
                Cancel order
              </button>
            }
          </div>
        </div>
      }

      @if (totalItems() > 0) {
        <app-pagination
          [currentPage]="currentPage()"
          [totalPages]="totalPages()"
          [pageSize]="pageSize()"
          [totalItems]="totalItems()"
          itemLabel="orders"
          (pageChange)="onPageChange($event)"
          (pageSizeChange)="onPageSizeChange($event)"
        />
      }
    </div>
  `,
})
export class AdminOrdersPageComponent implements OnInit {
  protected readonly statusOptions = ORDER_STATUS_OPTIONS;
  protected readonly statusClass = (status: OrderStatus) => ORDER_STATUS_COLORS[status];
  private readonly api = inject(OrdersApiService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  protected readonly loading = signal(true);
  protected readonly items = signal<Order[]>([]);
  protected readonly search = signal('');
  protected readonly statusFilter = signal('');
  protected readonly currentPage = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly totalPages = signal(1);
  protected readonly totalItems = signal(0);
  protected readonly expandedId = signal<number | null>(null);
  protected readonly updatingId = signal<number | null>(null);
  protected readonly expandedOrder = signal<Order | null>(null);

  protected readonly columns: TableColumn<Order>[] = [
    { key: 'id', header: 'Order', cell: (r) => `#${r.id}` },
    { key: 'customer', header: 'Customer', cell: (r) => r.user_username ?? '—' },
    { key: 'status', header: 'Status', cell: (r) => r.status_display },
    { key: 'total', header: 'Total', cell: (r) => `$${r.total}` },
    { key: 'date', header: 'Date', cell: (r) => new Date(r.created_at).toLocaleDateString() },
  ];

  protected trackBy = (row: Order) => row.id;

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

  protected onStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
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

  protected toggleDetail(id: number): void {
    if (this.expandedId() === id) {
      this.expandedId.set(null);
      this.expandedOrder.set(null);
      return;
    }
    this.expandedId.set(id);
    this.api.getOrder(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (order) => this.expandedOrder.set(order),
    });
  }

  protected onStatusChange(id: number, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as OrderStatus;
    this.updatingId.set(id);
    this.api.updateStatus(id, status).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (order) => {
        this.toast.success({ title: 'Status updated', description: `Order #${id} → ${order.status_display}` });
        this.updatingId.set(null);
        if (this.expandedId() === id) this.expandedOrder.set(order);
        this.fetchList();
      },
      error: (err) => {
        this.toast.error({ title: 'Update failed', description: getApiErrorMessage(err) });
        this.updatingId.set(null);
        this.fetchList();
      },
    });
  }

  protected canCancel(order: Order): boolean {
    return !['shipped', 'delivered', 'cancelled'].includes(order.status);
  }

  protected cancelOrder(id: number): void {
    this.updatingId.set(id);
    this.api.cancelOrder(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (order) => {
        this.toast.success({ title: 'Order cancelled' });
        this.updatingId.set(null);
        this.expandedOrder.set(order);
        this.fetchList();
      },
      error: (err) => {
        this.toast.error({ title: 'Cancel failed', description: getApiErrorMessage(err) });
        this.updatingId.set(null);
      },
    });
  }

  private fetchList(): void {
    this.loading.set(true);
    this.api
      .listOrders({
        page: this.currentPage(),
        page_size: this.pageSize(),
        ordering: '-created_at',
        ...(this.search() && { search: this.search() }),
        ...(this.statusFilter() && { status: this.statusFilter() }),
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
