import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideLayoutDashboard, LucideLogIn, LucideMenu, LucideSearch, LucideShoppingBag, LucideX } from '@lucide/angular';
import { AuthService } from '@core/services/auth.service';
import { CartService } from '@core/services/cart.service';
import { ROUTES } from '@core/constants/routes';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { signal } from '@angular/core';

@Component({
  selector: 'app-store-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, HlmButtonImports, HlmInputImports, LucideShoppingBag, LucideSearch, LucideLogIn, LucideLayoutDashboard, LucideMenu, LucideX],
  template: `
    <header class="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md">
      <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div class="flex items-center gap-3">
          <button type="button" class="lg:hidden p-2 -ml-2" (click)="mobileOpen.set(!mobileOpen())">
            @if (mobileOpen()) {
              <svg lucideX class="w-5 h-5"></svg>
            } @else {
              <svg lucideMenu class="w-5 h-5"></svg>
            }
          </button>
          <a [routerLink]="routes.STORE" class="flex items-center gap-2">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-black text-sm">D</div>
            <span class="hidden sm:block text-lg font-extrabold tracking-tight">DAM Store</span>
          </a>
        </div>

        <nav class="hidden lg:flex items-center gap-8 text-sm font-medium text-muted-foreground">
          <a [routerLink]="routes.STORE" routerLinkActive="text-primary" [routerLinkActiveOptions]="{ exact: true }" class="hover:text-foreground transition-colors">Home</a>
          <a href="/#categories" class="hover:text-foreground transition-colors">Categories</a>
          <a href="/#products" class="hover:text-foreground transition-colors">Products</a>
          @if (auth.user()) {
            <a [routerLink]="routes.MY_ORDERS" routerLinkActive="text-primary" class="hover:text-foreground transition-colors">My Orders</a>
          }
        </nav>

        <div class="hidden md:flex flex-1 max-w-md mx-4">
          <div class="relative w-full">
            <svg lucideSearch class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"></svg>
            <input hlmInput placeholder="Search products..." class="pl-9 h-10 w-full bg-muted/50" />
          </div>
        </div>

        <div class="flex items-center gap-2">
          <a [routerLink]="auth.user() ? routes.CART : routes.AUTH.LOGIN" class="p-2 rounded-lg hover:bg-muted transition-colors relative inline-flex">
            <svg lucideShoppingBag class="w-5 h-5"></svg>
            @if (cartService.itemCount() > 0) {
              <span class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {{ cartService.itemCount() }}
              </span>
            }
          </a>
          @if (auth.user(); as user) {
            <a hlmBtn variant="outline" size="sm" [routerLink]="routes.DASHBOARD.HOME" class="hidden sm:inline-flex gap-2">
              <svg lucideLayoutDashboard class="w-4 h-4"></svg>
              Dashboard
            </a>
          } @else {
            <a hlmBtn variant="outline" size="sm" [routerLink]="routes.AUTH.LOGIN" class="hidden sm:inline-flex gap-2">
              <svg lucideLogIn class="w-4 h-4"></svg>
              Sign in
            </a>
          }
        </div>
      </div>

      @if (mobileOpen()) {
        <div class="lg:hidden border-t border-border px-4 py-4 space-y-3 bg-card">
          <a [routerLink]="routes.STORE" class="block py-2 text-sm font-medium" (click)="mobileOpen.set(false)">Home</a>
          <a href="/#categories" class="block py-2 text-sm font-medium" (click)="mobileOpen.set(false)">Categories</a>
          <a href="/#products" class="block py-2 text-sm font-medium" (click)="mobileOpen.set(false)">Products</a>
          @if (auth.user()) {
            <a [routerLink]="routes.CART" class="block py-2 text-sm font-medium" (click)="mobileOpen.set(false)">Cart ({{ cartService.itemCount() }})</a>
            <a [routerLink]="routes.MY_ORDERS" class="block py-2 text-sm font-medium" (click)="mobileOpen.set(false)">My Orders</a>
          }
        </div>
      }
    </header>
  `,
})
export class StoreHeaderComponent {
  protected readonly auth = inject(AuthService);
  protected readonly cartService = inject(CartService);
  protected readonly routes = ROUTES;
  protected readonly mobileOpen = signal(false);
}
