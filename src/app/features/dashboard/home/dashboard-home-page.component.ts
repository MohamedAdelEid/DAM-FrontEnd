import { NgComponentOutlet } from '@angular/common';
import { Component, Type } from '@angular/core';
import { LucidePackage, LucideShoppingCart, LucideTrendingUp, LucideUsers } from '@lucide/angular';

interface DashboardStat {
  label: string;
  value: string;
  icon: Type<unknown>;
  color: string;
}

@Component({
  selector: 'app-dashboard-home-page',
  standalone: true,
  imports: [NgComponentOutlet],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-extrabold text-foreground">Dashboard</h1>
        <p class="text-muted-foreground mt-1">Overview of your ecommerce store performance</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        @for (stat of stats; track stat.label) {
          <div class="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-muted-foreground">{{ stat.label }}</p>
                <p class="text-2xl font-bold mt-1">{{ stat.value }}</p>
              </div>
              <div [class]="'w-11 h-11 rounded-lg flex items-center justify-center ' + stat.color">
                <ng-container *ngComponentOutlet="stat.icon; inputs: iconInputs" />
              </div>
            </div>
          </div>
        }
      </div>

      <div class="rounded-xl border border-border bg-card p-6">
        <h2 class="text-lg font-bold mb-2">Welcome to DAM Store</h2>
        <p class="text-muted-foreground leading-relaxed">
          Your dashboard is connected to the Django API. Auth, JWT tokens, and profile loading are wired up.
          Product and order modules can be built on the same API layer.
        </p>
      </div>
    </div>
  `,
})
export class DashboardHomePageComponent {
  protected readonly iconInputs = { class: 'w-5 h-5' };

  protected readonly stats: DashboardStat[] = [
    { label: 'Total sales', value: '$12,450', icon: LucideTrendingUp, color: 'bg-primary/10 text-primary' },
    { label: 'New orders', value: '28', icon: LucideShoppingCart, color: 'bg-orange-100 text-orange-600' },
    { label: 'Products', value: '156', icon: LucidePackage, color: 'bg-blue-100 text-blue-700' },
    { label: 'Customers', value: '892', icon: LucideUsers, color: 'bg-emerald-100 text-emerald-700' },
  ];
}
