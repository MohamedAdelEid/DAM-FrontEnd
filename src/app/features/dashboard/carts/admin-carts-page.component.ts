import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideChevronDown, LucideChevronUp } from '@lucide/angular';
import { debounceTime, Subject } from 'rxjs';
import { CartApiService } from '@core/api/cart-api.service';
import { Cart } from '@core/models/commerce.models';
import {
  DataTableComponent,
  LoadingComponent,
  PageHeaderComponent,
  PaginationComponent,
  TableColumn,
  TableToolbarComponent,
} from '@shared/components/dashboard';

@Component({
  selector: 'app-admin-carts-page',
  standalone: true,
  imports: [
    CurrencyPipe,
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
      <app-page-header title="Active Carts" description="Monitor customer shopping carts across the platform" />

      <div class="rounded-xl border border-border overflow-hidden bg-card">
        <app-table-toolbar [search]="search()" placeholder="Search by username or email..." (searchChange)="onSearchChange($event)" />

        @if (loading()) {
          <app-loading />
        } @else {
          <app-data-table [columns]="columns" [data]="items()" [trackBy]="trackBy" emptyMessage="No active carts.">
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

      @if (expandedCart(); as cart) {
        <div class="rounded-xl border border-border bg-card p-6">
          <h3 class="font-bold text-lg mb-1">{{ cart.user_username }}'s cart</h3>
          <p class="text-sm text-muted-foreground mb-4">{{ cart.user_email }}</p>
          <div class="divide-y divide-border">
            @for (item of cart.items; track item.id) {
              <div class="flex justify-between py-3 text-sm">
                <div>
                  <p class="font-medium">{{ item.product.name }}</p>
                  <p class="text-muted-foreground text-xs">Qty {{ item.quantity }} · {{ item.unit_price | currency }} each</p>
                </div>
                <span class="font-semibold">{{ item.subtotal | currency }}</span>
              </div>
            }
          </div>
          <p class="font-bold text-primary mt-4 pt-4 border-t border-border">Total: {{ cart.total_price | currency }}</p>
        </div>
      }

      @if (totalItems() > 0) {
        <app-pagination
          [currentPage]="currentPage()"
          [totalPages]="totalPages()"
          [pageSize]="pageSize()"
          [totalItems]="totalItems()"
          itemLabel="carts"
          (pageChange)="onPageChange($event)"
          (pageSizeChange)="onPageSizeChange($event)"
        />
      }
    </div>
  `,
})
export class AdminCartsPageComponent implements OnInit {
  private readonly api = inject(CartApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchSubject = new Subject<string>();

  protected readonly loading = signal(true);
  protected readonly items = signal<Cart[]>([]);
  protected readonly search = signal('');
  protected readonly currentPage = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly totalPages = signal(1);
  protected readonly totalItems = signal(0);
  protected readonly expandedId = signal<number | null>(null);
  protected readonly expandedCart = signal<Cart | null>(null);

  protected readonly columns: TableColumn<Cart>[] = [
    { key: 'user', header: 'Customer', cell: (r) => r.user_username ?? '—' },
    { key: 'email', header: 'Email', cell: (r) => r.user_email ?? '—' },
    { key: 'items', header: 'Items', cell: (r) => String(r.item_count) },
    { key: 'total', header: 'Total', cell: (r) => `$${r.total_price}` },
    { key: 'updated', header: 'Updated', cell: (r) => new Date(r.updated_at).toLocaleDateString() },
  ];

  protected trackBy = (row: Cart) => row.id;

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

  protected toggleDetail(id: number): void {
    if (this.expandedId() === id) {
      this.expandedId.set(null);
      this.expandedCart.set(null);
      return;
    }
    const cart = this.items().find((c) => c.id === id) ?? null;
    this.expandedId.set(id);
    this.expandedCart.set(cart);
  }

  private fetchList(): void {
    this.loading.set(true);
    this.api
      .listAdminCarts({
        page: this.currentPage(),
        page_size: this.pageSize(),
        ordering: '-updated_at',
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
