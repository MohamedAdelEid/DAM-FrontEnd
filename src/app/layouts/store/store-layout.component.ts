import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StoreFooterComponent } from './store-footer.component';
import { StoreHeaderComponent } from './store-header.component';

@Component({
  selector: 'app-store-layout',
  standalone: true,
  imports: [RouterOutlet, StoreHeaderComponent, StoreFooterComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-background">
      <app-store-header />
      <main class="flex-1">
        <router-outlet />
      </main>
      <app-store-footer />
    </div>
  `,
})
export class StoreLayoutComponent {}
