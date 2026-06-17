import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgmMotionDirective } from '@scripttype/ng-motion';
import { LucideExternalLink, LucideMenu, LucideX } from '@lucide/angular';
import { ROUTES } from '@core/constants/routes';
import { headerVariants } from '../constants/animations';
import { UserDropdownComponent } from './user-dropdown.component';

@Component({
  selector: 'app-dashboard-header',
  standalone: true,
  imports: [RouterLink, NgmMotionDirective, LucideMenu, LucideX, LucideExternalLink, UserDropdownComponent],
  template: `
    <header ngmMotion [variants]="headerVariants" [initial]="'hidden'" [animate]="'visible'" class="bg-card border-b border-border sticky top-0 z-30">
      <div class="flex items-center justify-between h-18 px-6">
        <button
          type="button"
          class="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
          (click)="mobileMenuToggle.emit()"
          [attr.aria-label]="isMobileMenuOpen() ? 'Close menu' : 'Open menu'"
        >
          @if (isMobileMenuOpen()) {
            <svg lucideX class="w-6 h-6"></svg>
          } @else {
            <svg lucideMenu class="w-6 h-6"></svg>
          }
        </button>

        <div class="hidden lg:block"></div>

        <div class="flex items-center gap-2 sm:gap-4 shrink-0">
          <a [routerLink]="routes.STORE" class="hidden sm:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
            <svg lucideExternalLink class="w-4 h-4"></svg>
            Visit store
          </a>
          <app-user-dropdown />
        </div>
      </div>
    </header>
  `,
})
export class DashboardHeaderComponent {
  readonly isMobileMenuOpen = input(false);
  readonly mobileMenuToggle = output<void>();

  protected readonly routes = ROUTES;
  protected readonly headerVariants = headerVariants;
}
