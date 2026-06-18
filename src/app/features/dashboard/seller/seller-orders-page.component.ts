import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucideChevronDown, LucideChevronUp } from '@lucide/angular';
import { debounceTime, Subject } from 'rxjs';
import { SellerApiService } from '@core/api/seller-api.service';
import { ROUTES } from '@core/constants/routes';
import { ORDER_STATUS_COLORS, ORDER_STATUS_OPTIONS } from '@core/models/commerce.models';
import { SellerOrder } from '@core/models/seller.models';
import {
  DataTableComponent,
  LoadingComponent,
  PageHeaderComponent,
  PaginationComponent,
  TableColumn,
  TableToolbarComponent,
} from '@shared/components/dashboard';

@Component({
  selector: 'app-seller-orders-page',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    LucideChevronDown,
    LucideChevronUp,
    PageHeaderComponent,
    TableToolbarComponent,
    DataTableComponent,
    PaginationComponent,
    LoadingComponent,
  ],
  template: `
    <div class="space-y-6">
      <app-page-header title="My orders" description="Orders that include products from your store" />

      @if (!hasStore()) {
        <div class="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm">
          <p class="font-semibold text-amber-900">Set up your store first</p>
          <a class="text-primary font-semibold hover:underline mt-2 inline-block" [routerLink]="routes.DASHBOARD.STORE">Go to my store</a>
        </div>
      }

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
          <app-data-table [columns]="columns" [data]="items()" [trackBy]="trackBy" emptyMessage="No orders yet.">
            <ng-template #actions let-row>
              <button type="button" class="p-2 rounded-lg hover:bg-muted" (click)="toggleDetail(row.id)">
                @if (expandedId() === row.id) {
                  <svg lucideChevronUp class="w-4 h-4"></svg>
                } @else {
                  <svg lucideChevronDown class="w-4 h-4"></svg>
                }
              </button>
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
          itemLabel="orders"
          (pageChange)="onPageChange($event)"
          (pageSizeChange)="onPageSizeChange($event)"
        />
      }

      @if (expandedOrder(); as order) {
        <div class="rounded-xl border border-border bg-card p-6 space-y-4">
          <div class="flex flex-wrap justify-between gap-3">
            <div>
              <h3 class="font-bold text-lg">Order #{{ order.id }}</h3>
              <p class="text-sm text-muted-foreground">{{ order.user_username }} · {{ order.user_email }}</p>
              <p class="text-xs text-muted-foreground mt-1">{{ order.created_at | date: 'medium' }}</p>
            </div>
            <span class="rounded-full px-3 py-1 text-xs font-semibold h-fit" [class]="statusClass(order.status)">{{ order.status_display }}</span>
          </div>
          <div class="divide-y divide-border">
            @for (item of order.items; track item.id) {
              <div class="flex justify-between py-3 text-sm">
                <div>
                  <p class="font-medium">{{ item.product?.name ?? 'Deleted product' }}</p>
                  <p class="text-muted-foreground text-xs">Qty {{ item.quantity }} · {{ item.unit_price | currency }} each</p>
                </div>
                <span class="font-semibold">{{ item.subtotal | currency }}</span>
              </div>
            }
          </div>
          <div class="flex justify-between pt-2 border-t border-border font-bold">
            <span>Your subtotal</span>
            <span>{{ order.seller_subtotal | currency }}</span>
          </div>
        </div>
      }
    </div>
  `,
})
export class SellerOrdersPageComponent implements OnInit {
  protected readonly routes = ROUTES;
  protected readonly statusOptions = ORDER_STATUS_OPTIONS;

  private readonly api = inject(SellerApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  protected readonly loading = signal(true);
  protected readonly hasStore = signal(true);
  protected readonly items = signal<SellerOrder[]>([]);
  protected readonly search = signal('');
  protected readonly statusFilter = signal('');
  protected readonly currentPage = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly totalPages = signal(1);
  protected readonly totalItems = signal(0);
  protected readonly expandedId = signal<number | null>(null);

  protected readonly expandedOrder = computed(() => {
    const id = this.expandedId();
    return id ? (this.items().find((o) => o.id === id) ?? null) : null;
  });

  protected readonly columns: TableColumn<SellerOrder>[] = [
    { key: 'id', header: 'Order', cell: (r) => `#${r.id}` },
    { key: 'customer', header: 'Customer', cell: (r) => r.user_username ?? '—' },
    { key: 'status', header: 'Status', cell: (r) => r.status_display },
    { key: 'subtotal', header: 'Your total', cell: (r) => `$${r.seller_subtotal}` },
    { key: 'date', header: 'Date', cell: (r) => new Date(r.created_at).toLocaleDateString() },
  ];

  protected trackBy = (row: SellerOrder) => row.id;

  ngOnInit(): void {
    this.api.getMyStore().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => this.hasStore.set(true),
      error: () => this.hasStore.set(false),
    });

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
    this.expandedId.update((current) => (current === id ? null : id));
  }

  protected statusClass(status: string): string {
    return ORDER_STATUS_COLORS[status as keyof typeof ORDER_STATUS_COLORS] ?? 'bg-muted text-muted-foreground';
  }

  private fetchList(): void {
    this.loading.set(true);
    this.api
      .listOrders({
        page: this.currentPage(),
        page_size: this.pageSize(),
        ...(this.search() && { search: this.search() }),
        ...(this.statusFilter() && { status: this.statusFilter() }),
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
