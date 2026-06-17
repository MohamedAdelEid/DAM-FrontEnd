import { Component, inject, output, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgmMotionDirective } from '@scripttype/ng-motion';
import { MobileOverlayComponent } from './components/mobile-overlay.component';
import { DashboardHeaderComponent } from './header/dashboard-header.component';
import { DashboardSidebarComponent } from './sidebar/dashboard-sidebar.component';
import { useMobileDetection } from './hooks/use-mobile-detection';
import { SIDEBAR_DURATION, SIDEBAR_EASE } from './constants/animations';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    NgmMotionDirective,
    MobileOverlayComponent,
    DashboardSidebarComponent,
    DashboardHeaderComponent,
  ],
  template: `
    <div class="min-h-screen bg-background" dir="ltr">
      @if (isMobile() && isMobileMenuOpen()) {
        <app-mobile-overlay (closed)="closeMobileMenu()" />
      }

      @if (!isMobile() || isMobileMenuOpen()) {
        <app-dashboard-sidebar
          [isCollapsed]="isMobile() ? false : isSidebarCollapsed()"
          [isMobile]="isMobile()"
          (toggle)="onSidebarToggle()"
        />
      }

      <div
        ngmMotion
        [animate]="!isMobile() ? { marginLeft: isSidebarCollapsed() ? 80 : 280 } : { marginLeft: 0 }"
        [transition]="{ duration: SIDEBAR_DURATION, ease: SIDEBAR_EASE }"
        [class.overflow-hidden]="isMobile() && isMobileMenuOpen()"
        class="flex-1"
      >
        <app-dashboard-header
          [isMobileMenuOpen]="isMobileMenuOpen()"
          (mobileMenuToggle)="toggleMobileMenu()"
        />
        <main class="p-6">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class DashboardLayoutComponent {
  protected readonly SIDEBAR_DURATION = SIDEBAR_DURATION;
  protected readonly SIDEBAR_EASE = SIDEBAR_EASE;

  readonly isMobile = useMobileDetection();
  readonly isSidebarCollapsed = signal(false);
  readonly isMobileMenuOpen = signal(false);

  onSidebarToggle(): void {
    if (this.isMobile()) {
      this.closeMobileMenu();
      return;
    }
    this.isSidebarCollapsed.update((value) => !value);
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((value) => !value);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }
}
