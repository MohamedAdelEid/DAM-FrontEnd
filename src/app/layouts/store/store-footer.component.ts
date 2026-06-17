import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ROUTES } from '@core/constants/routes';

@Component({
  selector: 'app-store-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="border-t border-border bg-card mt-16">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div class="md:col-span-2">
            <div class="flex items-center gap-2 mb-4">
              <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-black text-sm">D</div>
              <span class="text-lg font-extrabold">DAM Store</span>
            </div>
            <p class="text-sm text-muted-foreground leading-relaxed max-w-md">
              Your multi-vendor marketplace for quality products. Shop from trusted sellers with secure checkout and fast delivery.
            </p>
          </div>
          <div>
            <h4 class="font-bold mb-4">Quick links</h4>
            <ul class="space-y-2 text-sm text-muted-foreground">
              <li><a [routerLink]="routes.STORE" class="hover:text-primary transition-colors">Home</a></li>
              <li><a href="#categories" class="hover:text-primary transition-colors">Categories</a></li>
              <li><a href="#products" class="hover:text-primary transition-colors">Products</a></li>
              <li><a [routerLink]="routes.AUTH.REGISTER" class="hover:text-primary transition-colors">Become a seller</a></li>
            </ul>
          </div>
          <div>
            <h4 class="font-bold mb-4">Account</h4>
            <ul class="space-y-2 text-sm text-muted-foreground">
              <li><a [routerLink]="routes.AUTH.LOGIN" class="hover:text-primary transition-colors">Sign in</a></li>
              <li><a [routerLink]="routes.AUTH.REGISTER" class="hover:text-primary transition-colors">Create account</a></li>
              <li><a [routerLink]="routes.DASHBOARD.HOME" class="hover:text-primary transition-colors">Admin dashboard</a></li>
            </ul>
          </div>
        </div>
        <div class="mt-10 pt-6 border-t border-border text-center text-sm text-muted-foreground">
          © {{ year }} DAM Store. All rights reserved.
        </div>
      </div>
    </footer>
  `,
})
export class StoreFooterComponent {
  protected readonly routes = ROUTES;
  protected readonly year = new Date().getFullYear();
}
