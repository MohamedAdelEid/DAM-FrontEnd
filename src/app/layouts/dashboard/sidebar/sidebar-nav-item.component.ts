import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgmMotionDirective } from '@scripttype/ng-motion';
import { SidebarItem } from '@core/constants/sidebar-items';
import { cn } from '@shared/utils/cn';
import { fieldTransition, SIDEBAR_DURATION, SIDEBAR_EASE } from '../constants/animations';
import { SidebarIconComponent } from './sidebar-icon.component';

@Component({
  selector: 'app-sidebar-nav-item',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgmMotionDirective, SidebarIconComponent],
  template: `
    @if (item().href) {
      <a
        [routerLink]="item().href!"
        routerLinkActive="bg-primary text-white"
        [routerLinkActiveOptions]="{ exact: item().id === 'dashboard' }"
        (click)="clicked.emit()"
        ngmMotion
        [initial]="{ opacity: 0, y: 10 }"
        [animate]="{ opacity: 1, y: 0 }"
        [transition]="fieldTransition(index())"
        [class]="linkClass(false)"
        [attr.aria-label]="item().label"
      >
        <app-sidebar-icon [icon]="item().icon" />
        @if (!isCollapsed()) {
          <span class="text-md font-medium whitespace-nowrap overflow-hidden">{{ item().label }}</span>
        }
      </a>
    } @else {
      <button
        type="button"
        ngmMotion
        [initial]="{ opacity: 0, y: 10 }"
        [animate]="{ opacity: 1, y: 0 }"
        [transition]="fieldTransition(index())"
        (click)="clicked.emit()"
        [class]="linkClass(item().danger ?? false)"
        [attr.aria-label]="item().label"
      >
        <app-sidebar-icon [icon]="item().icon" />
        @if (!isCollapsed()) {
          <span class="text-md font-medium whitespace-nowrap overflow-hidden">{{ item().label }}</span>
        }
      </button>
    }
  `,
})
export class SidebarNavItemComponent {
  readonly item = input.required<SidebarItem>();
  readonly index = input(0);
  readonly isCollapsed = input(false);
  readonly clicked = output<void>();

  protected readonly fieldTransition = fieldTransition;
  protected readonly SIDEBAR_DURATION = SIDEBAR_DURATION;
  protected readonly SIDEBAR_EASE = SIDEBAR_EASE;

  protected linkClass(isDanger: boolean): string {
    return cn(
      'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-200 focus:outline-none',
      this.isCollapsed() && 'justify-center',
      isDanger
        ? 'text-red-500 hover:bg-red-100'
        : 'text-sidebar-foreground hover:bg-primary hover:text-white [&.bg-primary]:text-white',
    );
  }
}
