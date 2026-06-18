import { Component, input, output } from '@angular/core';
import { cn } from '@shared/utils/cn';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'muted';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-primary/10 text-primary',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-blue-100 text-blue-800',
  muted: 'bg-muted text-muted-foreground',
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span [class]="badgeClass()">{{ label() }}</span>
  `,
})
export class StatusBadgeComponent {
  readonly label = input.required<string>();
  readonly variant = input<BadgeVariant>('default');

  protected badgeClass(): string {
    return cn(
      'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
      VARIANT_CLASSES[this.variant()],
    );
  }
}
