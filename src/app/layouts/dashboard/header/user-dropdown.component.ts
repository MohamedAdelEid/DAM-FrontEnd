import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgmMotionDirective } from '@scripttype/ng-motion';
import { AuthService } from '@core/services/auth.service';
import { ROUTES } from '@core/constants/routes';
import { dropdownVariants } from '../constants/animations';

@Component({
  selector: 'app-user-dropdown',
  standalone: true,
  imports: [RouterLink, NgmMotionDirective],
  template: `
    <div class="relative" #dropdownRef>
      <button type="button" (click)="toggle()" class="flex items-center gap-3 transition-all duration-200 focus:outline-none" [attr.aria-expanded]="isOpen()">
        <div class="w-10 h-10 rounded-full bg-primary flex items-center justify-center relative">
          <span class="text-primary-foreground font-semibold text-sm">{{ initials() }}</span>
          <div class="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white"></div>
        </div>
      </button>

      @if (isOpen()) {
        <div
          ngmMotion
          [variants]="dropdownVariants"
          [initial]="'hidden'"
          [animate]="'visible'"
          [exit]="'exit'"
          class="absolute right-0 mt-2 w-48 bg-card rounded-lg shadow-lg border border-border py-1 z-50"
          role="menu"
        >
          <div class="px-4 py-2 border-b border-border">
            <p class="text-sm font-semibold truncate">{{ displayName() }}</p>
            <p class="text-xs text-muted-foreground truncate">{{ email() }}</p>
          </div>
          <a [routerLink]="routes.DASHBOARD.SETTINGS" class="block px-4 py-2 text-sm text-foreground hover:bg-muted" role="menuitem" (click)="close()">Settings</a>
          <hr class="my-1 border-border" />
          <button type="button" (click)="logout()" class="block w-full text-left px-4 py-2 text-sm text-destructive hover:bg-destructive/10" role="menuitem">Sign out</button>
        </div>
      }
    </div>
  `,
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
})
export class UserDropdownComponent {
  private readonly auth = inject(AuthService);
  private readonly dropdownRef = viewChild<ElementRef<HTMLElement>>('dropdownRef');

  protected readonly routes = ROUTES;
  protected readonly dropdownVariants = dropdownVariants;
  readonly isOpen = signal(false);

  readonly initials = () => {
    const name = this.displayName();
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  displayName(): string {
    const user = this.auth.user();
    return user?.full_name?.trim() || user?.username || '?';
  }

  email(): string {
    return this.auth.user()?.email ?? '';
  }

  toggle(): void {
    this.isOpen.update((open) => !open);
  }

  close(): void {
    this.isOpen.set(false);
  }

  logout(): void {
    this.close();
    void this.auth.logout();
  }

  onDocumentClick(event: MouseEvent): void {
    const element = this.dropdownRef()?.nativeElement;
    if (element && !element.contains(event.target as Node)) {
      this.close();
    }
  }
}
