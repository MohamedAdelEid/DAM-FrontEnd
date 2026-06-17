import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucideChevronDown, LucideChevronUp, LucidePackage, LucideXCircle } from '@lucide/angular';
import { OrdersApiService } from '@core/api/orders-api.service';
import { ROUTES } from '@core/constants/routes';
import { ORDER_STATUS_COLORS, Order } from '@core/models/commerce.models';
import { getApiErrorMessage } from '@core/utils/api-error';
import { ToastService } from '@core/services/toast.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { LoadingComponent } from '@shared/components/dashboard';

@Component({
  selector: 'app-my-orders-page',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    RouterLink,
    HlmButtonImports,
    LoadingComponent,
    LucideChevronDown,
    LucideChevronUp,
    LucidePackage,
    LucideXCircle,
  ],
  template: `
    <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      <h1 class="text-3xl font-extrabold mb-2">My Orders</h1>
      <p class="text-muted-foreground mb-8">Track and manage your order history</p>

      @if (loading()) {
        <app-loading />
      } @else if (!orders().length) {
        <div class="rounded-2xl border border-border bg-card p-12 text-center">
          <svg lucidePackage class="w-16 h-16 mx-auto text-muted-foreground/40 mb-4"></svg>
          <h2 class="text-xl font-bold mb-2">No orders yet</h2>
          <p class="text-muted-foreground mb-6">Your orders will appear here after checkout.</p>
          <a hlmBtn [routerLink]="routes.STORE">Start shopping</a>
        </div>
      } @else {
        <div class="space-y-4">
          @for (order of orders(); track order.id) {
            <div class="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
              <button type="button" class="w-full flex flex-wrap items-center justify-between gap-3 p-5 text-left hover:bg-muted/30 transition-colors" (click)="toggleExpand(order.id)">
                <div>
                  <p class="font-bold">Order #{{ order.id }}</p>
                  <p class="text-sm text-muted-foreground mt-0.5">{{ order.created_at | date: 'medium' }}</p>
                </div>
                <div class="flex items-center gap-3">
                  <span class="rounded-full px-3 py-1 text-xs font-semibold" [class]="statusClass(order.status)">{{ order.status_display }}</span>
                  <span class="font-bold text-primary">{{ order.total | currency }}</span>
                  @if (expandedId() === order.id) {
                    <svg lucideChevronUp class="w-4 h-4 text-muted-foreground"></svg>
                  } @else {
                    <svg lucideChevronDown class="w-4 h-4 text-muted-foreground"></svg>
                  }
                </div>
              </button>

              @if (expandedId() === order.id) {
                <div class="border-t border-border px-5 py-4 bg-muted/20 space-y-3">
                  @for (item of order.items; track item.id) {
                    <div class="flex justify-between text-sm">
                      <span>{{ item.product?.name ?? 'Product' }} × {{ item.quantity }}</span>
                      <span>{{ item.subtotal | currency }}</span>
                    </div>
                  }
                  <div class="border-t border-border pt-3 flex flex-wrap justify-between items-center gap-3 text-sm">
                    <div class="space-y-1">
                      <p>Subtotal: {{ order.subtotal | currency }}</p>
                      <p>Shipping: {{ order.shipping_cost | currency }}</p>
                    </div>
                    @if (canCancel(order)) {
                      <button hlmBtn variant="outline" size="sm" class="gap-1 text-destructive border-destructive/30" [disabled]="cancellingId() === order.id" (click)="cancel(order.id)">
                        <svg lucideXCircle class="w-4 h-4"></svg>
                        Cancel order
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class MyOrdersPageComponent implements OnInit {
  protected readonly routes = ROUTES;
  protected readonly statusClass = (status: Order['status']) => ORDER_STATUS_COLORS[status];
  private readonly ordersApi = inject(OrdersApiService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal(true);
  protected readonly orders = signal<Order[]>([]);
  protected readonly expandedId = signal<number | null>(null);
  protected readonly cancellingId = signal<number | null>(null);

  ngOnInit(): void {
    this.fetchOrders();
  }

  protected toggleExpand(id: number): void {
    this.expandedId.update((current) => (current === id ? null : id));
  }

  protected canCancel(order: Order): boolean {
    return !['shipped', 'delivered', 'cancelled'].includes(order.status);
  }

  protected cancel(id: number): void {
    this.cancellingId.set(id);
    this.ordersApi
      .cancelOrder(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toast.success({ title: 'Order cancelled' });
          this.cancellingId.set(null);
          this.fetchOrders();
        },
        error: (err) => {
          this.toast.error({ title: 'Cancel failed', description: getApiErrorMessage(err) });
          this.cancellingId.set(null);
        },
      });
  }

  private fetchOrders(): void {
    this.loading.set(true);
    this.ordersApi
      .listOrders({ ordering: '-created_at', page_size: 50 })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.orders.set(res.results);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}
