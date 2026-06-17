import { Component, computed, inject, input, output } from '@angular/core';
import { Router } from '@angular/router';
import { NgmMotionDirective } from '@scripttype/ng-motion';
import { LucidePanelLeftClose, LucideShoppingBag } from '@lucide/angular';
import { adminSidebarItems, SidebarItem, SidebarItems } from '@core/constants/sidebar-items';
import { AuthService } from '@core/services/auth.service';
import { cn } from '@shared/utils/cn';
import {
  mobileSidebarVariants,
  SIDEBAR_DURATION,
  SIDEBAR_EASE,
  sidebarVariants,
} from '../constants/animations';
import { SidebarNavItemComponent } from './sidebar-nav-item.component';

@Component({
  selector: 'app-dashboard-sidebar',
  standalone: true,
  imports: [NgmMotionDirective, LucidePanelLeftClose, LucideShoppingBag, SidebarNavItemComponent],
  template: `
    <aside
      ngmMotion
      [variants]="isMobile() ? mobileSidebarVariants : sidebarVariants"
      [initial]="isMobile() ? 'hidden' : 'initial'"
      [animate]="isMobile() ? 'visible' : isCollapsed() ? 'collapsed' : 'expanded'"
      [exit]="isMobile() ? 'hidden' : undefined"
      [transition]="
        isMobile()
          ? { type: 'spring', damping: 26, stiffness: 260 }
          : { duration: SIDEBAR_DURATION, ease: SIDEBAR_EASE }
      "
      [class]="
        cn(
          'fixed left-0 top-0 h-screen bg-sidebar overflow-hidden flex flex-col border-r border-sidebar-border',
          !isCollapsed() ? 'px-5' : 'px-4',
          isMobile() ? 'z-50 shadow-[8px_0_30px_rgba(0,0,0,0.12)] w-[280px]' : 'z-40'
        )
      "
    >
      <div [class]="cn('flex items-center h-18 border-b border-sidebar-border', isCollapsed() ? 'justify-center' : 'justify-between')">
        @if (!isCollapsed()) {
          <div ngmMotion [initial]="{ opacity: 0 }" [animate]="{ opacity: 1 }" class="flex items-center gap-3">
            <div class="relative flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary">
              <svg lucideShoppingBag class="w-7 h-7"></svg>
            </div>
            <div>
              <p class="font-extrabold text-sidebar-foreground leading-tight">DAM Store</p>
              <p class="text-xs text-muted-foreground">Admin panel</p>
            </div>
          </div>
        }

        <button
          type="button"
          (click)="toggle.emit()"
          class="p-1 rounded-lg border border-sidebar-border hover:border-primary hover:text-primary transition-colors focus:outline-none"
          [attr.aria-label]="isCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
        >
          <div ngmMotion [animate]="{ rotate: isCollapsed() ? 180 : 0 }" [transition]="{ duration: SIDEBAR_DURATION, ease: SIDEBAR_EASE }">
            <svg lucidePanelLeftClose class="w-5 h-5"></svg>
          </div>
        </button>
      </div>

      <nav class="flex flex-col pt-4 flex-1">
        @if (!isCollapsed()) {
          <p class="text-sm text-sidebar-foreground mb-3">Main pages</p>
        }

        <div class="space-y-1">
          @for (item of items().main; track item.id; let i = $index) {
            <app-sidebar-nav-item
              [item]="item"
              [index]="i"
              [isCollapsed]="isCollapsed()"
              [isActive]="activeItem() === item.id"
              (clicked)="onItemClick(item)"
            />
          }
        </div>

        <div class="mt-auto space-y-2">
          <div class="my-4 border-t border-sidebar-border"></div>
          @if (!isCollapsed()) {
            <p class="text-sm text-sidebar-foreground mb-3">Account</p>
          }
          @for (item of items().secondary; track item.id; let i = $index) {
            <app-sidebar-nav-item
              [item]="item"
              [index]="items().main.length + i"
              [isCollapsed]="isCollapsed()"
              [isActive]="activeItem() === item.id"
              (clicked)="onItemClick(item)"
            />
          }
        </div>
      </nav>
    </aside>
  `,
})
export class DashboardSidebarComponent {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  readonly items = input<SidebarItems>(adminSidebarItems);
  readonly isCollapsed = input(false);
  readonly isMobile = input(false);
  readonly toggle = output<void>();

  protected readonly cn = cn;
  protected readonly sidebarVariants = sidebarVariants;
  protected readonly mobileSidebarVariants = mobileSidebarVariants;
  protected readonly SIDEBAR_DURATION = SIDEBAR_DURATION;
  protected readonly SIDEBAR_EASE = SIDEBAR_EASE;

  readonly activeItem = computed(() => {
    const url = this.router.url;
    const all = [...this.items().main, ...this.items().secondary];
    return all.find((item) => item.href && url.startsWith(item.href))?.id ?? 'dashboard';
  });

  onItemClick(item: SidebarItem): void {
    if (item.id === 'logout') {
      void this.auth.logout();
      return;
    }
    if (item.href) {
      void this.router.navigateByUrl(item.href);
    }
    if (this.isMobile()) {
      this.toggle.emit();
    }
  }
}
