import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucidePackage, LucideShoppingCart, LucideStore, LucideTrendingUp, LucideUsers } from '@lucide/angular';
import { DashboardApiService } from '@core/api/dashboard-api.service';
import { SellerApiService } from '@core/api/seller-api.service';
import { ROUTES } from '@core/constants/routes';
import { DashboardStats } from '@core/models/customer.models';
import { SellerStats } from '@core/models/seller.models';
import { AuthService } from '@core/services/auth.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { LoadingComponent, StatCardComponent } from '@shared/components/dashboard';

@Component({
  selector: 'app-dashboard-home-page',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, HlmButtonImports, LoadingComponent, StatCardComponent],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-extrabold">{{ pageTitle() }}</h1>
          <p class="text-muted-foreground mt-1">Welcome back, {{ displayName() }}</p>
        </div>
        <a hlmBtn variant="outline" [routerLink]="routes.STORE">Visit store</a>
      </div>

      @if (loading()) {
        <app-loading message="Loading stats..." />
      } @else if (auth.isAdmin() && adminStats(); as s) {
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <app-stat-card label="Total revenue" [value]="(s.total_revenue | currency) ?? '$0'" [hint]="'Last 30 days: ' + (s.recent_revenue | currency)" [icon]="icons.trending" iconColor="bg-primary/10 text-primary" />
          <app-stat-card label="Orders" [value]="formatNum(s.total_orders)" [hint]="s.recent_orders + ' this month'" [icon]="icons.cart" iconColor="bg-orange-100 text-orange-600" />
          <app-stat-card label="Products" [value]="formatNum(s.total_products)" [hint]="s.pending_orders + ' pending orders'" [icon]="icons.package" iconColor="bg-blue-100 text-blue-700" />
          <app-stat-card label="Customers" [value]="formatNum(s.total_customers)" [hint]="s.total_sellers + ' sellers'" [icon]="icons.users" iconColor="bg-emerald-100 text-emerald-700" />
        </div>
      } @else if (auth.isSeller() && sellerStats(); as s) {
        @if (!s.has_store) {
          <div class="rounded-xl border border-amber-200 bg-amber-50 p-5">
            <p class="font-semibold text-amber-900">Complete your store setup</p>
            <p class="text-sm text-amber-800 mt-1">Create your store profile to start selling on DAM Store.</p>
            <a hlmBtn class="mt-4" [routerLink]="routes.DASHBOARD.STORE">Set up my store</a>
          </div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <app-stat-card label="My revenue" [value]="(s.total_revenue | currency) ?? '$0'" [hint]="'Last 30 days: ' + (s.recent_revenue | currency)" [icon]="icons.trending" iconColor="bg-primary/10 text-primary" />
            <app-stat-card label="Orders" [value]="formatNum(s.total_orders)" [hint]="s.recent_orders + ' this month'" [icon]="icons.cart" iconColor="bg-orange-100 text-orange-600" />
            <app-stat-card label="Products" [value]="formatNum(s.active_products)" [hint]="s.total_products + ' total listed'" [icon]="icons.package" iconColor="bg-blue-100 text-blue-700" />
            <app-stat-card label="Store" [value]="s.is_approved ? 'Approved' : 'Pending'" [hint]="s.store_name" [icon]="icons.store" iconColor="bg-emerald-100 text-emerald-700" />
          </div>
        }
      }

      <div class="grid md:grid-cols-3 gap-4">
        @for (link of quickLinks(); track link.href) {
          <a [routerLink]="link.href" class="rounded-xl border border-border bg-card p-5 hover:border-primary/30 hover:shadow-md transition-all">
            <p class="font-bold">{{ link.label }}</p>
            <p class="text-sm text-muted-foreground mt-1">{{ link.desc }}</p>
          </a>
        }
      </div>
    </div>
  `,
})
export class DashboardHomePageComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly routes = ROUTES;
  protected readonly icons = {
    trending: LucideTrendingUp,
    cart: LucideShoppingCart,
    package: LucidePackage,
    users: LucideUsers,
    store: LucideStore,
  };

  private readonly adminApi = inject(DashboardApiService);
  private readonly sellerApi = inject(SellerApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal(true);
  protected readonly adminStats = signal<DashboardStats | null>(null);
  protected readonly sellerStats = signal<SellerStats | null>(null);

  protected readonly pageTitle = () => {
    if (this.auth.isAdmin()) return 'Admin dashboard';
    if (this.auth.isSeller()) return 'Seller dashboard';
    return 'Dashboard';
  };

  protected readonly quickLinks = () => {
    if (this.auth.isAdmin()) {
      return [
        { label: 'Orders', href: ROUTES.DASHBOARD.ORDERS, desc: 'Process and track customer orders' },
        { label: 'Products', href: ROUTES.DASHBOARD.PRODUCTS, desc: 'Manage catalog and inventory' },
        { label: 'Customers', href: ROUTES.DASHBOARD.CUSTOMERS, desc: 'Review and manage users' },
      ];
    }
    if (this.auth.isSeller()) {
      return [
        { label: 'My products', href: ROUTES.DASHBOARD.MY_PRODUCTS, desc: 'Add and manage your listings' },
        { label: 'My orders', href: ROUTES.DASHBOARD.MY_ORDERS, desc: 'View incoming customer orders' },
        { label: 'My store', href: ROUTES.DASHBOARD.STORE, desc: 'Update store name, logo, and description' },
      ];
    }
    return [{ label: 'Profile', href: ROUTES.DASHBOARD.SETTINGS, desc: 'Update your account details' }];
  };

  ngOnInit(): void {
    if (this.auth.isAdmin()) {
      this.adminApi.getStats().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (data) => {
          this.adminStats.set(data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
      return;
    }

    if (this.auth.isSeller()) {
      this.sellerApi.getStats().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (data) => {
          this.sellerStats.set(data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
      return;
    }

    this.loading.set(false);
  }

  protected displayName(): string {
    const user = this.auth.user();
    return user?.full_name?.trim() || user?.username || 'User';
  }

  protected formatNum(value: number): string {
    return String(value);
  }
}
